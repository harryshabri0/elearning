export const blockchainService = {
    // Generate SHA-256 Hash
    generateHash: async (data) => {
        const text = JSON.stringify(data);
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    },

    // Verify Hash
    verifyHash: async (data, hash) => {
        const computedHash = await this.generateHash(data);
        return computedHash === hash;
    }
};
