(function () {
    const app = document.querySelector(".app");
    // Ensure the connection is established to the correct server port
    const socket = io();
    let uname = "";

    // The key is to correctly toggle the display property
    app.querySelector("#join-screen #join-user").addEventListener("click", () => {
        const username = app.querySelector("#join-screen #username").value.trim();
        if (username.length === 0) return;

        uname = username;

        // 1. Emit the 'newuser' event to the server
        socket.emit("newuser", username);

        // 2. Hide the join screen and show the chat screen
        document.querySelector("#join-screen").style.display = "none";
        document.querySelector("#chat-screen").style.display = "flex";
    });

    // Send message
    app.querySelector("#chat-screen #send-message").addEventListener("click", () => {
        const input = app.querySelector("#chat-screen #message-input");
        const message = input.value.trim();
        if (message.length === 0) return;

        // Render your own message
        renderMessage("my", { username: uname, text: message });

        // Send the message to the server for broadcast
        socket.emit("chat", { username: uname, text: message });

        input.value = "";
    });

    // Listen for Enter key press on the message input
    app.querySelector("#chat-screen #message-input").addEventListener("keypress", (e) => {
        if (e.key === 'Enter') {
            app.querySelector("#chat-screen #send-message").click();
        }
    });

    // Exit
    app.querySelector("#chat-screen #exit-chat").addEventListener("click", () => {
        socket.emit("exituser", uname);
        window.location.reload(); // Simple way to reset the client state
    });

    // Listen for server events
    socket.on("update", (msg) => renderMessage("update", msg));
    socket.on("chat", (msg) => renderMessage("other", msg));

    function renderMessage(type, message) {
        const messageContainer = app.querySelector("#chat-screen .messages");
        let el = document.createElement("div");

        if (type === "my") {
            el.className = "chats my-chats";
            // Use escapeHtml here for security!
            el.innerHTML = `<div class="name">You</div><div class="text">${escapeHtml(message.text)}</div>`;
        } else if (type === "other") {
            el.className = "chats other-chats";
            el.innerHTML = `<div class="name">${escapeHtml(message.username)}</div><div class="text">${escapeHtml(message.text)}</div>`;
        } else if (type === "update") {
            el.className = "update";
            el.textContent = escapeHtml(message);
        }

        messageContainer.appendChild(el);

        // Scroll to the latest message
        messageContainer.scrollTop = messageContainer.scrollHeight;
    }

    // Simple HTML escape to prevent XSS injection (Good security practice!)
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
})();