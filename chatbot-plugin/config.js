// Configuration for different websites
const ChatbotConfig = {
    // Default dataset (fallback)
    defaultDataset: './datasets/website1.json',
    
    // Website-specific datasets
    websites: {
        'website1.com': './datasets/website1.json',
        'website2.com': './datasets/website2.json',
        'localhost': './datasets/website1.json' // for testing
    },
    
    // Auto-detect website and load appropriate dataset
    autoConfigure: function() {
        const currentHost = window.location.hostname;
        
        // Find matching dataset
        let datasetUrl = this.defaultDataset;
        
        for (const [domain, url] of Object.entries(this.websites)) {
            if (currentHost.includes(domain)) {
                datasetUrl = url;
                break;
            }
        }
        
        return datasetUrl;
    },
    
    // Manual configuration
    configure: function(websiteKey) {
        return this.websites[websiteKey] || this.defaultDataset;
    }
};