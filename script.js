
// ==========================================
// ORVIX AI - COMPLETE CHAT SYSTEM
// ==========================================

// 1. ORVIX-BRAIN CONNECTION

const AI_API_URL = "https://orvixbrain.pranit4829.workers.dev/";

// 2. HTML ELEMENTS

const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatContainer = document.querySelector(".chat-container");
const welcome = document.querySelector(".welcome");

const historyContainer = document.getElementById("chatHistory");
const newChatButton = document.getElementById("newChatButton");

// 3. CHAT MEMORY

function loadSavedChats() {
    try {
        const data = JSON.parse(
            localStorage.getItem("orvixChats") || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not load chats:", error);
        return [];
    }
}

let savedChats = loadSavedChats();
let currentChatId = null;
let conversationHistory = [];

// 4. SAVE CHATS

function saveChats() {
    try {
        localStorage.setItem(
            "orvixChats",
            JSON.stringify(savedChats)
        );

        return true;
    } catch (error) {
        console.error("Chat saving failed:", error);
        return false;
    }
}

// 5. CREATE MESSAGE ELEMENTS

function addMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.className =
        sender === "user" ? "user-message" : "ai-message";

    messageElement.textContent = message;

    chatContainer.appendChild(messageElement);

    chatContainer.scrollTop = chatContainer.scrollHeight;

    return messageElement;
}

// 6. CREATE OR UPDATE CHAT

function saveCurrentChat() {
    if (conversationHistory.length === 0) return;

    if (!currentChatId) {
        currentChatId = Date.now().toString();
    }

    let chat = savedChats.find(
        item => item.id === currentChatId
    );

    const firstMessage = conversationHistory.find(
        item => item.role === "user"
    );

    const title = firstMessage
        ? firstMessage.content.substring(0, 35)
        : "New Chat";

    if (chat) {
        chat.messages = [...conversationHistory];
        chat.title = title;
    } else {
        chat = {
            id: currentChatId,
            title: title,
            messages: [...conversationHistory],
            createdAt: Date.now()
        };

        savedChats.unshift(chat);
    }

    saveChats();
    renderChatHistory();
}

// 7. DISPLAY CHAT HISTORY

function renderChatHistory() {
    if (!historyContainer) return;

    historyContainer.innerHTML = "";

    savedChats.forEach(chat => {
        const item = document.createElement("div");

        item.className = "history-item";
        item.textContent = chat.title || "New Chat";

        item.addEventListener("click", () => {
            openChat(chat.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";

        deleteButton.addEventListener("click", event => {
            event.stopPropagation();
            deleteChat(chat.id);
        });

        item.appendChild(deleteButton);
        historyContainer.appendChild(item);
    });
}

// 8. OPEN PREVIOUS CHAT

function openChat(chatId) {
    const chat = savedChats.find(
        item => item.id === chatId
    );

    if (!chat) return;

    currentChatId = chat.id;
    conversationHistory = [...chat.messages];

    chatContainer.innerHTML = "";

    if (welcome) {
        welcome.style.display = "none";
    }

    conversationHistory.forEach(message => {
        addMessage(
            message.content,
            message.role
        );
    });

    renderChatHistory();
}

// 9. START NEW CHAT

function createNewChat() {
    currentChatId = null;
    conversationHistory = [];

    chatContainer.innerHTML = "";

    if (welcome) {
        welcome.style.display = "";
    }

    if (userInput) {
        userInput.value = "";
        userInput.focus();
    }
}

// 10. DELETE CHAT

function deleteChat(chatId) {
    savedChats = savedChats.filter(
        chat => chat.id !== chatId
    );

    if (currentChatId === chatId) {
        createNewChat();
    }

    saveChats();
    renderChatHistory();
}

// 11. SEND MESSAGE TO ORVIX-BRAIN

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || !sendButton) return;

    userInput.value = "";

    if (welcome) {
        welcome.style.display = "none";
    }

    // Display user message

    addMessage(message, "user");

    conversationHistory.push({
        role: "user",
        content: message
    });

    saveCurrentChat();

    // Show loading message

    const loadingMessage = addMessage(
        "ORVIX is thinking...",
        "ai"
    );

    sendButton.disabled = true;

    try {
        const response = await fetch(AI_API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok || !data.response) {
            throw new Error(
                data.error || "ORVIX could not respond."
            );
        }

        // Display AI response

        loadingMessage.textContent = data.response;

        conversationHistory.push({
            role: "assistant",
            content: data.response
        });

        saveCurrentChat();

    } catch (error) {
        console.error("ORVIX ERROR:", error);

        loadingMessage.textContent =
            "Sorry! ORVIX encountered an error. Please try again.";

    } finally {
        sendButton.disabled = false;
        chatContainer.scrollTop = chatContainer.scrollHeight;
        userInput.focus();
    }
}

// 12. BUTTON CONNECTIONS

if (sendButton) {
    sendButton.addEventListener("click", sendMessage);
}

if (userInput) {
    userInput.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });
}

if (newChatButton) {
    newChatButton.addEventListener("click", createNewChat);
}

// 13. LOAD SAVED CHAT HISTORY

renderChatHistory();

console.log("ORVIX AI initialized successfully!");
console.log("Saved conversations:", savedChats.length);
