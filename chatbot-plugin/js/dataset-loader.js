class DatasetLoader {
    constructor() {
        this.dataset = null;
        this.currentDataset = null;
        this.isLoaded = false;
    }

    async loadDataset(datasetUrl) {
        try {
            console.log('📁 Loading dataset from:', datasetUrl);

            // Add cache busting
            const url = datasetUrl + '?t=' + Date.now();

            const response = await fetch(url);
            console.log('📊 Response status:', response.status, response.statusText);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
            }

            const data = await response.json();
            console.log('📦 Dataset loaded successfully:', data.name);

            // Validate dataset structure
            if (!data.responses) {
                console.warn('⚠️ Dataset missing "responses" object, creating empty one');
                data.responses = {};
            }

            this.dataset = data;
            this.currentDataset = datasetUrl;
            this.isLoaded = true;

            console.log('✅ Dataset ready:', {
                name: data.name,
                responses: Object.keys(data.responses).length,
                keywords: Object.keys(data.keywords || {}).length
            });

            return this.dataset;

        } catch (error) {
            console.error('❌ Error loading dataset:', error);
            this.isLoaded = false;
            throw error;
        }
    }
    findResponse(userInput) {
        console.log('🔍 Finding response for:', userInput);
        console.log('📊 Dataset loaded:', this.isLoaded);
        console.log('📁 Current dataset:', this.currentDataset);

        if (!this.dataset || !this.isLoaded) {
            console.log('❌ No dataset loaded');
            return "I'm not configured yet. Please load a dataset first.";
        }

        const input = userInput.toLowerCase().trim();

        if (!input) {
            return "Please type a message so I can help you!";
        }

        console.log('🔍 Searching in dataset...');

        // Exact match
        for (const [question, answer] of Object.entries(this.dataset.responses)) {
            if (input === question.toLowerCase()) {
                console.log('✅ Exact match found:', question);
                return answer;
            }
        }

        // Partial match
        for (const [question, answer] of Object.entries(this.dataset.responses)) {
            const lowerQuestion = question.toLowerCase();
            if (input.includes(lowerQuestion) || lowerQuestion.includes(input)) {
                console.log('✅ Partial match found:', question);
                return answer;
            }
        }

        // Keyword matching
        const keywords = this.dataset.keywords || {};
        for (const [keyword, response] of Object.entries(keywords)) {
            if (input.includes(keyword.toLowerCase())) {
                console.log('✅ Keyword match found:', keyword);
                return response;
            }
        }

        console.log('❌ No match found');
        return this.dataset.defaultResponse || "I'm not sure how to help with that. Can you try rephrasing your question?";
    }

    getDatasetInfo() {
        if (!this.dataset) return null;

        return {
            name: this.dataset.name,
            description: this.dataset.description,
            responsesCount: Object.keys(this.dataset.responses || {}).length,
            keywordsCount: Object.keys(this.dataset.keywords || {}).length,
            isLoaded: this.isLoaded
        };
    }
}