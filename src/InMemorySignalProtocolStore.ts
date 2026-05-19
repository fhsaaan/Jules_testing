import {
    Direction,
} from '@privacyresearch/libsignal-protocol-typescript';
import type {
    StorageType,
    KeyPairType,
    SessionRecordType,
} from '@privacyresearch/libsignal-protocol-typescript';

export class InMemorySignalProtocolStore implements StorageType {
    private identityKeyPair: KeyPairType | undefined;
    private localRegistrationId: number | undefined;

    private preKeys: Record<string, KeyPairType> = {};
    private signedPreKeys: Record<string, KeyPairType> = {};
    private sessions: Record<string, SessionRecordType> = {};
    private identities: Record<string, ArrayBuffer> = {};

    constructor() {}

    public async getIdentityKeyPair(): Promise<KeyPairType | undefined> {
        return this.identityKeyPair;
    }

    public async getLocalRegistrationId(): Promise<number | undefined> {
        return this.localRegistrationId;
    }

    public putIdentityKeyPair(identityKeyPair: KeyPairType): void {
        this.identityKeyPair = identityKeyPair;
    }

    public putLocalRegistrationId(registrationId: number): void {
        this.localRegistrationId = registrationId;
    }

    public async isTrustedIdentity(
        identifier: string,
        identityKey: ArrayBuffer,
        direction: Direction
    ): Promise<boolean> {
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

    public async loadIdentityKey(identifier: string): Promise<ArrayBuffer | undefined> {
        return this.identities[identifier];
    }

    public async saveIdentity(
        identifier: string,
        identityKey: ArrayBuffer,
        nonblockingApproval?: boolean
    ): Promise<boolean> {
        if (identifier === null) {
            throw new Error('tried to put identity key for undefined/null key');
        }

        const address = identifier;
        const existing = this.identities[address];
        this.identities[address] = identityKey;

        if (existing && this.toString(identityKey) !== this.toString(existing)) {
            return true;
        } else {
            return false;
        }
    }

    public async loadPreKey(keyId: string | number): Promise<KeyPairType | undefined> {
        let res = this.preKeys[String(keyId)];
        if (res !== undefined) {
            res = { pubKey: res.pubKey, privKey: res.privKey };
        }
        return res;
    }

    public async storePreKey(keyId: string | number, keyPair: KeyPairType): Promise<void> {
        this.preKeys[String(keyId)] = keyPair;
    }

    public async removePreKey(keyId: string | number): Promise<void> {
        delete this.preKeys[String(keyId)];
    }

    public async loadSession(encodedAddress: string): Promise<SessionRecordType | undefined> {
        let session = this.sessions[encodedAddress];
        if (session !== undefined) {
            return session;
        }
        return undefined;
    }

    public async storeSession(encodedAddress: string, record: SessionRecordType): Promise<void> {
        this.sessions[encodedAddress] = record;
    }

    public async removeSession(encodedAddress: string): Promise<void> {
        delete this.sessions[encodedAddress];
    }

    public async loadSignedPreKey(keyId: string | number): Promise<KeyPairType | undefined> {
        let res = this.signedPreKeys[String(keyId)];
        if (res !== undefined) {
            res = { pubKey: res.pubKey, privKey: res.privKey };
        }
        return res;
    }

    public async storeSignedPreKey(keyId: string | number, keyPair: KeyPairType): Promise<void> {
        this.signedPreKeys[String(keyId)] = keyPair;
    }

    public async removeSignedPreKey(keyId: string | number): Promise<void> {
        delete this.signedPreKeys[String(keyId)];
    }

    // A helper method to put sessions since it's sometimes used
    public async getSession(encodedAddress: string): Promise<SessionRecordType | undefined> {
        return this.loadSession(encodedAddress);
    }

    public async removeAllSessions(encodedAddress: string): Promise<void> {
        const prefix = encodedAddress + '::';
        for (const key of Object.keys(this.sessions)) {
            if (key.startsWith(prefix) || key === encodedAddress) {
                delete this.sessions[key];
            }
        }
    }

    private toString(thing: ArrayBuffer | string): string {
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
