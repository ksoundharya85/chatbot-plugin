class Chatbot {
    constructor() {
        this.datasetLoader = new DatasetLoader();
        this.isOpen = false;
        this.initialized = false;
        this.init();
    }

    init() {
        if (this.initialized) {
            console.log('⚠️ Chatbot already initialized');
            return;
        }

        this.createChatbotHTML();
        this.bindEvents();
        this.initialized = true;
        console.log('✅ Chatbot initialization complete');
    }

    createChatbotHTML() {
        try {
            this.widget = document.getElementById('chatbot-widget');
            this.messagesContainer = document.getElementById('chatbot-messages');
            this.userInput = document.getElementById('user-input');
            this.sendBtn = document.getElementById('send-btn');
            this.toggleBtn = document.getElementById('chatbot-toggle');
            this.closeBtn = document.getElementById('close-chatbot');

            if (!this.messagesContainer) {
                console.error('❌ Could not find messages container');
                return;
            }

            // Only add welcome message if container is empty
            if (this.messagesContainer.children.length === 0) {
                this.addMessage("Initializing chatbot...", 'bot');
            }

        } catch (error) {
            console.error('❌ Error creating chatbot HTML:', error);
        }
    }


    bindEvents() {
        this.toggleBtn.addEventListener('click', () => this.toggleChatbot());
        this.closeBtn.addEventListener('click', () => this.closeChatbot());
        this.sendBtn.addEventListener('click', () => this.sendMessage());

        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    toggleChatbot() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.widget.classList.add('active');
            this.userInput.focus();
            this.addWelcomeMessage();
        } else {
            this.widget.classList.remove('active');
        }
    }

    openChatbot() {
        this.isOpen = true;
        this.widget.classList.add('active');
        this.userInput.focus();
        this.addWelcomeMessage();
    }

    closeChatbot() {
        this.isOpen = false;
        this.widget.classList.remove('active');
    }

     addWelcomeMessage() {
        if (this.messagesContainer && this.messagesContainer.children.length <= 1) {
            const welcomeMsg = this.datasetLoader.dataset?.welcomeMessage || 
                             "Hello! I'm your AI assistant. How can I help you today?";
            this.clearMessages();
            this.addMessage(welcomeMsg, 'bot');
        }
    }

    async sendMessage() {
        const message = this.userInput.value.trim();
        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        this.userInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Get bot response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.datasetLoader.findResponse(message);
            this.addMessage(response, 'bot');
        }, 1000);
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.textContent = text;

        this.messagesContainer.appendChild(messageDiv);
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'typing-indicator';
        typingDiv.textContent = 'AI is typing...';

        this.messagesContainer.appendChild(typingDiv);
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Method to load dataset for a specific website
    async loadWebsiteDataset(datasetUrl) {
        try {
            console.log('Loading dataset from:', datasetUrl);
            await this.datasetLoader.loadDataset(datasetUrl);
            this.clearMessages();
            this.addWelcomeMessage();
            return true;
        } catch (error) {
            console.error('Failed to load dataset:', error);
            this.addMessage('I am ready to help! However, my knowledge base could not be loaded.', 'bot');
            return false;
        }
    }

    clearMessages() {
        this.messagesContainer.innerHTML = '';
    }

    // Get chatbot status
    getStatus() {
        return {
            isOpen: this.isOpen,
            datasetLoaded: !!this.datasetLoader.dataset,
            datasetInfo: this.datasetLoader.getDatasetInfo()
        };
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new Chatbot();
});