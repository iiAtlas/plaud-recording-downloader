import {
  BlobSource,
  Conversion,
  Input,
  Mp3OutputFormat,
  OGG,
  Output,
  StreamTarget
} from 'mediabunny';
import { registerMp3Encoder } from '@mediabunny/mp3-encoder';
import { detectAudioExtension } from '../lib/audio-format.js';
import { writeId3Tag } from '../lib/id3.js';
import { MESSAGE_TYPES } from '../lib/messaging.js';

globalThis[Symbol.for('@mediabunny/mp3-encoder:workerUrl')] = chrome.runtime.getURL(
  'vendor/mediabunny-mp3-encoder.worker.js'
);
registerMp3Encoder();

const activeConversions = new Map();
const convertedAudio = new Map();
let stagingDirectory;

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || sender.tab) return;

  switch (message?.type) {
    case MESSAGE_TYPES.CONVERT_OPUS: {
      const { id, url, frames } = message.payload;
      const controller = new globalThis.AbortController();
      activeConversions.set(id, controller);
      const heartbeat = setInterval(() => {
        chrome.runtime.sendMessage({ type: MESSAGE_TYPES.HEARTBEAT }).catch(() => {});
      }, 20000);
      convertOpus(id, url, frames, controller.signal)
        .then((objectUrl) => respond({ objectUrl }))
        .catch(() => respond({ objectUrl: null }))
        .finally(() => {
          clearInterval(heartbeat);
          activeConversions.delete(id);
        });
      return true;
    }
    case MESSAGE_TYPES.ABORT_CONVERSION:
      activeConversions.get(message.payload.id)?.abort();
      break;
    case MESSAGE_TYPES.RELEASE_CONVERTED_AUDIO:
      releaseAudio(message.payload.objectUrl).catch(console.warn);
      break;
  }
});

async function getStagingDirectory() {
  if (!stagingDirectory) {
    stagingDirectory = (async () => {
      const root = await navigator.storage.getDirectory();
      const directory = await root.getDirectoryHandle('converted-audio', { create: true });
      // A browser restart invalidates the previous document's object URLs.
      for await (const name of directory.keys()) {
        await directory.removeEntry(name);
      }
      return directory;
    })().catch((error) => {
      stagingDirectory = undefined;
      throw error;
    });
  }
  return stagingDirectory;
}

async function convertOpus(id, url, frames, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Unable to fetch Plaud audio.');
  const source = await response.blob();
  if (detectAudioExtension(await source.slice(0, 4096).arrayBuffer()) !== 'opus') {
    throw new Error('Expected Ogg Opus audio.');
  }

  const directory = await getStagingDirectory();
  const name = `${id}.mp3`;
  const input = new Input({ source: new BlobSource(source), formats: [OGG] });
  let writable;
  let conversion;
  let objectUrl;
  const abort = () => conversion?.cancel().catch(() => {});

  try {
    signal.throwIfAborted();
    const file = await directory.getFileHandle(name, { create: true });
    writable = await file.createWritable();
    const output = new Output({
      format: new Mp3OutputFormat(),
      target: new StreamTarget(writable, { chunked: true, chunkSize: 1024 * 1024 })
    });
    conversion = await Conversion.init({
      input,
      output,
      audio: { codec: 'mp3', bitrate: 96000 },
      tags: {}
    });
    if (!conversion.isValid) throw new Error('Unable to decode Plaud Opus audio.');
    signal.throwIfAborted();
    signal.addEventListener('abort', abort, { once: true });
    await conversion.execute();
    signal.throwIfAborted();

    const converted = await file.getFile();
    if (!converted.size) throw new Error('MP3 conversion returned an empty file.');
    const tag = frames.length ? writeId3Tag(new ArrayBuffer(0), frames) : new ArrayBuffer(0);
    objectUrl = URL.createObjectURL(new globalThis.Blob([tag, converted], { type: 'audio/mpeg' }));
    const expiration = setTimeout(
      () => releaseAudio(objectUrl).catch(console.warn),
      30 * 60 * 1000
    );
    convertedAudio.set(objectUrl, { directory, name, expiration });
    return objectUrl;
  } finally {
    signal.removeEventListener('abort', abort);
    input.dispose();
    if (!objectUrl) {
      await writable?.abort().catch(() => {});
      await directory.removeEntry(name).catch(() => {});
    }
  }
}

async function releaseAudio(objectUrl) {
  const artifact = convertedAudio.get(objectUrl);
  if (!artifact) return;
  convertedAudio.delete(objectUrl);
  clearTimeout(artifact.expiration);
  URL.revokeObjectURL(objectUrl);
  await artifact.directory.removeEntry(artifact.name);
}
