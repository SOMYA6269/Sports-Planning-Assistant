const { ChromaClient } = require('chromadb');

class ChromaService {
    constructor() {
        this.client = null;
        this.host = process.env.CHROMA_HOST || 'localhost';
        this.port = this.host.includes('trychroma.com') ? 443 : 8000;
        this.tenant = process.env.CHROMA_TENANT || 'default_tenant';
        this.database = process.env.CHROMA_DATABASE || 'default_database';
        this.apiKey = process.env.CHROMA_API_KEY;
    }

    isConfigured() {
        return !!this.apiKey || !!process.env.GEMINI_API_KEY;
    }

    async initialize() {
        if (!this.isConfigured()) return;

        try {
            const clientParams = {
                host: this.host.replace('https://', '').replace('http://', ''),
                port: this.port,
                ssl: this.host.includes('trychroma.com') || this.port === 443,
                tenant: this.tenant,
                database: this.database
            };

            // Use headers for modern chromadb auth
            if (this.apiKey) {
                clientParams.headers = {
                    "X-Chroma-Token": this.apiKey,
                    "Authorization": `Bearer ${this.apiKey}`
                };
            }

            console.log(`[Chroma] Connecting to ${clientParams.ssl ? 'https' : 'http'}://${clientParams.host}:${clientParams.port}`);
            this.client = new ChromaClient(clientParams);
            
            // Minimal check
            const hb = await this.client.heartbeat();
            console.log('[Chroma] Cloud Instance Connected. Heartbeat:', hb);
        } catch (err) {
            console.error('[Chroma] Cloud Connection Failed:', err.message);
            // Don't crash the server, just log the error
        }
    }

    async ragSearch(query, limit = 5) {
        if (!this.client) return "Vector DB not connected. Using real-time reasoning.";
        try {
            const collection = await this.client.getOrCreateCollection({ name: "sports_knowledge" });
            const results = await collection.query({ queryTexts: [query], nResults: limit });
            return results.documents[0]?.join('\n\n') || "No relevant historical context found.";
        } catch (err) {
            return `Context retrieval unavailable: ${err.message}`;
        }
    }

    async addDocuments(collectionName, documents, ids, metadatas) {
        if (!this.client) return;
        try {
            const collection = await this.client.getOrCreateCollection({ name: collectionName });
            await collection.add({ ids, documents, metadatas });
        } catch (err) {
            console.error('[Chroma Add Error]:', err.message);
        }
    }
}

module.exports = new ChromaService();
