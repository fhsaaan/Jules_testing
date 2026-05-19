import { Direction } from '@privacyresearch/libsignal-protocol-typescript';
import type { StorageType, KeyPairType, SessionRecordType } from '@privacyresearch/libsignal-protocol-typescript';
export declare class InMemorySignalProtocolStore implements StorageType {
    private identityKeyPair;
    private localRegistrationId;
    private preKeys;
    private signedPreKeys;
    private sessions;
    private identities;
    constructor();
    getIdentityKeyPair(): Promise<KeyPairType | undefined>;
    getLocalRegistrationId(): Promise<number | undefined>;
    putIdentityKeyPair(identityKeyPair: KeyPairType): void;
    putLocalRegistrationId(registrationId: number): void;
    isTrustedIdentity(identifier: string, identityKey: ArrayBuffer, direction: Direction): Promise<boolean>;
    loadIdentityKey(identifier: string): Promise<ArrayBuffer | undefined>;
    saveIdentity(identifier: string, identityKey: ArrayBuffer, nonblockingApproval?: boolean): Promise<boolean>;
    loadPreKey(keyId: string | number): Promise<KeyPairType | undefined>;
    storePreKey(keyId: string | number, keyPair: KeyPairType): Promise<void>;
    removePreKey(keyId: string | number): Promise<void>;
    loadSession(encodedAddress: string): Promise<SessionRecordType | undefined>;
    storeSession(encodedAddress: string, record: SessionRecordType): Promise<void>;
    removeSession(encodedAddress: string): Promise<void>;
    loadSignedPreKey(keyId: string | number): Promise<KeyPairType | undefined>;
    storeSignedPreKey(keyId: string | number, keyPair: KeyPairType): Promise<void>;
    removeSignedPreKey(keyId: string | number): Promise<void>;
    getSession(encodedAddress: string): Promise<SessionRecordType | undefined>;
    removeAllSessions(encodedAddress: string): Promise<void>;
    private toString;
}
//# sourceMappingURL=InMemorySignalProtocolStore.d.ts.map