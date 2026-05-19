import { Direction, } from '@privacyresearch/libsignal-protocol-typescript';
export class InMemorySignalProtocolStore {
    identityKeyPair;
    localRegistrationId;
    preKeys = {};
    signedPreKeys = {};
    sessions = {};
    identities = {};
    constructor() { }
    async getIdentityKeyPair() {
        return this.identityKeyPair;
    }
    async getLocalRegistrationId() {
        return this.localRegistrationId;
    }
    putIdentityKeyPair(identityKeyPair) {
        this.identityKeyPair = identityKeyPair;
    }
    putLocalRegistrationId(registrationId) {
        this.localRegistrationId = registrationId;
    }
    async isTrustedIdentity(identifier, identityKey, direction) {
        if (identifier === null) {
            throw new Error('tried to check identity key for undefined/null key');
        }
        if (!(identityKey instanceof ArrayBuffer)) {
            throw new Error('Expected identityKey to be an ArrayBuffer');
        }
        const trusted = this.identities[identifier];
        if (trusted === undefined) {
            return true;
        }
        return this.toString(trusted) === this.toString(identityKey);
    }
    async loadIdentityKey(identifier) {
        return this.identities[identifier];
    }
    async saveIdentity(identifier, identityKey, nonblockingApproval) {
        if (identifier === null) {
            throw new Error('tried to put identity key for undefined/null key');
        }
        const address = identifier;
        const existing = this.identities[address];
        this.identities[address] = identityKey;
        if (existing && this.toString(identityKey) !== this.toString(existing)) {
            return true;
        }
        else {
            return false;
        }
    }
    async loadPreKey(keyId) {
        let res = this.preKeys[String(keyId)];
        if (res !== undefined) {
            res = { pubKey: res.pubKey, privKey: res.privKey };
        }
        return res;
    }
    async storePreKey(keyId, keyPair) {
        this.preKeys[String(keyId)] = keyPair;
    }
    async removePreKey(keyId) {
        delete this.preKeys[String(keyId)];
    }
    async loadSession(encodedAddress) {
        let session = this.sessions[encodedAddress];
        if (session !== undefined) {
            return session;
        }
        return undefined;
    }
    async storeSession(encodedAddress, record) {
        this.sessions[encodedAddress] = record;
    }
    async removeSession(encodedAddress) {
        delete this.sessions[encodedAddress];
    }
    async loadSignedPreKey(keyId) {
        let res = this.signedPreKeys[String(keyId)];
        if (res !== undefined) {
            res = { pubKey: res.pubKey, privKey: res.privKey };
        }
        return res;
    }
    async storeSignedPreKey(keyId, keyPair) {
        this.signedPreKeys[String(keyId)] = keyPair;
    }
    async removeSignedPreKey(keyId) {
        delete this.signedPreKeys[String(keyId)];
    }
    // A helper method to put sessions since it's sometimes used
    async getSession(encodedAddress) {
        return this.loadSession(encodedAddress);
    }
    async removeAllSessions(encodedAddress) {
        const prefix = encodedAddress + '::';
        for (const key of Object.keys(this.sessions)) {
            if (key.startsWith(prefix) || key === encodedAddress) {
                delete this.sessions[key];
            }
        }
    }
    toString(thing) {
        if (typeof thing === 'string') {
            return thing;
        }
        // convert ArrayBuffer to string without Buffer
        const uint8Array = new Uint8Array(thing);
        let str = '';
        for (let i = 0; i < uint8Array.length; i++) {
            const charCode = uint8Array[i];
            if (charCode !== undefined) {
                str += String.fromCharCode(charCode);
            }
        }
        return str;
    }
}
//# sourceMappingURL=InMemorySignalProtocolStore.js.map