import { InMemorySignalProtocolStore } from './InMemorySignalProtocolStore.js';
import libsignal from '@privacyresearch/libsignal-protocol-typescript';
const { KeyHelper, SignalProtocolAddress, SessionBuilder, SessionCipher, } = libsignal;
async function run() {
    // 1. Create stores for Alice and Bob
    const aliceStore = new InMemorySignalProtocolStore();
    const bobStore = new InMemorySignalProtocolStore();
    const aliceAddress = new SignalProtocolAddress('+12345678901', 1);
    const bobAddress = new SignalProtocolAddress('+19876543210', 1);
    console.log('Generating keys...');
    // 2. Generate identity keys and registration IDs for Alice and Bob
    const aliceIdentityKeyPair = await KeyHelper.generateIdentityKeyPair();
    const aliceRegistrationId = KeyHelper.generateRegistrationId();
    aliceStore.putIdentityKeyPair(aliceIdentityKeyPair);
    aliceStore.putLocalRegistrationId(aliceRegistrationId);
    const bobIdentityKeyPair = await KeyHelper.generateIdentityKeyPair();
    const bobRegistrationId = KeyHelper.generateRegistrationId();
    bobStore.putIdentityKeyPair(bobIdentityKeyPair);
    bobStore.putLocalRegistrationId(bobRegistrationId);
    // 3. Generate pre-keys for Bob
    const bobPreKey = await KeyHelper.generatePreKey(1);
    bobStore.storePreKey(bobPreKey.keyId, bobPreKey.keyPair);
    // 4. Generate signed pre-key for Bob
    const bobSignedPreKey = await KeyHelper.generateSignedPreKey(bobIdentityKeyPair, 1);
    bobStore.storeSignedPreKey(bobSignedPreKey.keyId, bobSignedPreKey.keyPair);
    console.log('Building session...');
    // 5. Construct Bob's pre-key bundle as it would be fetched from a server
    const bobPreKeyBundle = {
        identityKey: bobIdentityKeyPair.pubKey,
        registrationId: bobRegistrationId,
        preKey: {
            keyId: bobPreKey.keyId,
            publicKey: bobPreKey.keyPair.pubKey
        },
        signedPreKey: {
            keyId: bobSignedPreKey.keyId,
            publicKey: bobSignedPreKey.keyPair.pubKey,
            signature: bobSignedPreKey.signature,
        }
    };
    // 6. Alice processes Bob's pre-key bundle to start a session
    const aliceSessionBuilder = new SessionBuilder(aliceStore, bobAddress);
    await aliceSessionBuilder.processPreKey(bobPreKeyBundle);
    console.log('Encrypting message...');
    // 7. Alice encrypts a message for Bob
    const aliceSessionCipher = new SessionCipher(aliceStore, bobAddress);
    const messageStr = "Hello Bob! This is Alice.";
    const messageBuffer = new TextEncoder().encode(messageStr).buffer;
    const ciphertext = await aliceSessionCipher.encrypt(messageBuffer);
    console.log(`Encrypted message type: ${ciphertext.type}`);
    console.log('Decrypting message...');
    // 8. Bob receives the message and decrypts it
    const bobSessionCipher = new SessionCipher(bobStore, aliceAddress);
    let plaintextBuffer;
    if (ciphertext.type === 3) { // PreKeyWhisperMessage
        if (!ciphertext.body)
            throw new Error('Missing body');
        plaintextBuffer = await bobSessionCipher.decryptPreKeyWhisperMessage(ciphertext.body, 'binary');
    }
    else if (ciphertext.type === 1) { // WhisperMessage
        if (!ciphertext.body)
            throw new Error('Missing body');
        plaintextBuffer = await bobSessionCipher.decryptWhisperMessage(ciphertext.body, 'binary');
    }
    else {
        throw new Error('Unknown message type');
    }
    const plaintextStr = new TextDecoder().decode(plaintextBuffer);
    console.log(`Bob successfully decrypted: "${plaintextStr}"`);
}
run().catch((err) => {
    console.error('Error running Signal protocol demo:', err);
});
//# sourceMappingURL=index.js.map