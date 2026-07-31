import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  Check,
  CheckCheck,
  Image,
  LoaderCircle,
  MessageCircle,
  Search,
  Send,
  Smile,
  Sparkles,
  X,
} from "lucide-react";

import EmojiPicker from "emoji-picker-react";

import Navbar from "../components/Navbar";

import {
  getConversations,
  getMessages,
  markSeen,
  sendMessage,
} from "../api/messageApi";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useSocket,
} from "../context/SocketContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function Messages() {
  const location = useLocation();

  const { user } = useAuth();

  const {
    socket,
    onlineUsers,
  } = useSocket();

  const initialSelectedUser =
    location.state?.selectedUser || null;

  const [conversations, setConversations] =
    useState([]);

  const [selectedUser, setSelectedUser] =
    useState(initialSelectedUser);

  const [messages, setMessages] =
    useState([]);

  const [text, setText] =
    useState("");

  const [image, setImage] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [
    showEmojiPicker,
    setShowEmojiPicker,
  ] = useState(false);

  const [loadingChats, setLoadingChats] =
    useState(true);

  const [
    loadingMessages,
    setLoadingMessages,
  ] = useState(false);

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const messagesEndRef =
    useRef(null);

  const imageInputRef =
    useRef(null);

  const emojiPickerRef =
    useRef(null);

  const currentUserId = (
    user?._id || user?.id
  )?.toString();

  const getUserId = (person) =>
    (
      person?._id ||
      person?.id ||
      person
    )?.toString();

  const getMessageUserId = (
    person
  ) =>
    (
      person?._id ||
      person?.id ||
      person
    )?.toString();

  const loadConversations = async (
    automaticallySelect = false
  ) => {
    try {
      setLoadingChats(true);

      const data =
        await getConversations();

      const conversationData =
        Array.isArray(data)
          ? data
          : data?.conversations || [];

      setConversations(
        conversationData
      );

      if (
        automaticallySelect &&
        !selectedUser &&
        conversationData.length > 0
      ) {
        setSelectedUser(
          conversationData[0]
            .otherUser
        );
      }
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to load conversations."
      );
    } finally {
      setLoadingChats(false);
    }
  };

  useEffect(() => {
    loadConversations(
      !initialSelectedUser
    );
  }, []);

  useEffect(() => {
    if (
      location.state?.selectedUser
    ) {
      setSelectedUser(
        location.state.selectedUser
      );
    }
  }, [location.state]);

  useEffect(() => {
    const loadSelectedConversation =
      async () => {
        if (!selectedUser) {
          setMessages([]);
          return;
        }

        try {
          setLoadingMessages(true);
          setError("");

          const selectedUserId =
            getUserId(selectedUser);

          const data =
            await getMessages(
              selectedUserId
            );

          const messageData =
            Array.isArray(data)
              ? data
              : data?.messages || [];

          setMessages(messageData);

          await markSeen(
            selectedUserId
          );
        } catch (requestError) {
          setError(
            requestError.response
              ?.data?.message ||
              "Unable to load messages."
          );
        } finally {
          setLoadingMessages(false);
        }
      };

    loadSelectedConversation();
  }, [selectedUser]);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleReceiveMessage =
      async (newMessage) => {
        const senderId =
          getMessageUserId(
            newMessage.sender
          );

        const activeUserId =
          getUserId(
            selectedUser
          );

        if (
          senderId === activeUserId
        ) {
          setMessages(
            (previousMessages) => {
              const alreadyExists =
                previousMessages.some(
                  (message) =>
                    message._id ===
                    newMessage._id
                );

              if (alreadyExists) {
                return previousMessages;
              }

              return [
                ...previousMessages,
                newMessage,
              ];
            }
          );

          try {
            await markSeen(senderId);
          } catch (
            requestError
          ) {
            console.error(
              "Seen status error:",
              requestError
            );
          }
        } else {
          socket.emit(
            "markDelivered",
            {
              messageId:
                newMessage._id,
              senderId,
            }
          );
        }

        loadConversations();
      };

    const handleMessageSent = (
      newMessage
    ) => {
      const receiverId =
        getMessageUserId(
          newMessage.receiver
        );

      const activeUserId =
        getUserId(
          selectedUser
        );

      if (
        receiverId !== activeUserId
      ) {
        return;
      }

      setMessages(
        (previousMessages) => {
          const alreadyExists =
            previousMessages.some(
              (message) =>
                message._id ===
                newMessage._id
            );

          if (alreadyExists) {
            return previousMessages;
          }

          return [
            ...previousMessages,
            newMessage,
          ];
        }
      );

      loadConversations();
    };

    const handleMessageDelivered = ({
      messageId,
    }) => {
      setMessages(
        (previousMessages) =>
          previousMessages.map(
            (message) =>
              message._id ===
              messageId
                ? {
                    ...message,
                    status:
                      "delivered",
                  }
                : message
          )
      );
    };

    const handleMessagesSeen = ({
      seenBy,
    }) => {
      const seenById =
        seenBy?.toString();

      setMessages(
        (previousMessages) =>
          previousMessages.map(
            (message) => {
              const senderId =
                getMessageUserId(
                  message.sender
                );

              const receiverId =
                getMessageUserId(
                  message.receiver
                );

              if (
                senderId ===
                  currentUserId &&
                receiverId ===
                  seenById
              ) {
                return {
                  ...message,
                  status: "seen",
                };
              }

              return message;
            }
          )
      );
    };

    socket.on(
      "receiveMessage",
      handleReceiveMessage
    );

    socket.on(
      "messageSent",
      handleMessageSent
    );

    socket.on(
      "messageDelivered",
      handleMessageDelivered
    );

    socket.on(
      "messagesSeen",
      handleMessagesSeen
    );

    return () => {
      socket.off(
        "receiveMessage",
        handleReceiveMessage
      );

      socket.off(
        "messageSent",
        handleMessageSent
      );

      socket.off(
        "messageDelivered",
        handleMessageDelivered
      );

      socket.off(
        "messagesSeen",
        handleMessagesSeen
      );
    };
  }, [
    socket,
    selectedUser,
    currentUserId,
  ]);

  useEffect(() => {
    messagesEndRef.current
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }, [messages]);

  useEffect(() => {
    const handleOutsideClick = (
      event
    ) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(
          event.target
        )
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(
          imagePreview
        );
      }
    };
  }, [imagePreview]);

  const filteredConversations =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return conversations;
      }

      return conversations.filter(
        (conversation) => {
          const person =
            conversation.otherUser;

          return (
            person?.name
              ?.toLowerCase()
              .includes(query) ||
            person?.username
              ?.toLowerCase()
              .includes(query)
          );
        }
      );
    }, [
      conversations,
      search,
    ]);

  const isUserOnline = (
    person
  ) => {
    const personId =
      getUserId(person);

    if (!personId) {
      return false;
    }

    return onlineUsers.some(
      (onlineUserId) =>
        onlineUserId.toString() ===
        personId
    );
  };

  const handleSelectConversation = (
    conversation
  ) => {
    setSelectedUser(
      conversation.otherUser
    );

    setShowEmojiPicker(false);
    setError("");
  };

  const handleEmojiClick = (
    emojiData
  ) => {
    setText(
      (previousText) =>
        previousText +
        emojiData.emoji
    );
  };

  const handleImageChange = (
    event
  ) => {
    const selectedImage =
      event.target.files?.[0];

    if (!selectedImage) {
      return;
    }

    if (
      !selectedImage.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select a valid image file."
      );

      event.target.value = "";
      return;
    }

    if (
      selectedImage.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Image size must be less than 5 MB."
      );

      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImage(selectedImage);

    setImagePreview(
      URL.createObjectURL(
        selectedImage
      )
    );

    setError("");
  };

  const removeSelectedImage =
    () => {
      if (imagePreview) {
        URL.revokeObjectURL(
          imagePreview
        );
      }

      setImage(null);
      setImagePreview("");

      if (
        imageInputRef.current
      ) {
        imageInputRef.current.value =
          "";
      }
    };

  const handleSendMessage =
    async (event) => {
      event.preventDefault();

      const receiverId =
        getUserId(selectedUser);

      if (
        !receiverId ||
        sending
      ) {
        return;
      }

      if (
        !text.trim() &&
        !image
      ) {
        return;
      }

      try {
        setSending(true);
        setError("");

        const formData =
          new FormData();

        formData.append(
          "text",
          text.trim()
        );

        if (image) {
          formData.append(
            "image",
            image
          );
        }

        const response =
          await sendMessage(
            receiverId,
            formData
          );

        const createdMessage =
          response?.message ||
          response?.messageData ||
          response;

        if (
          createdMessage?._id
        ) {
          setMessages(
            (previousMessages) => {
              const alreadyExists =
                previousMessages.some(
                  (message) =>
                    message._id ===
                    createdMessage._id
                );

              if (alreadyExists) {
                return previousMessages;
              }

              return [
                ...previousMessages,
                createdMessage,
              ];
            }
          );
        }

        setText("");
        removeSelectedImage();
        setShowEmojiPicker(false);

        await loadConversations();
      } catch (requestError) {
        setError(
          requestError.response?.data
            ?.message ||
            "Unable to send message."
        );
      } finally {
        setSending(false);
      }
    };

  const formatMessageTime = (
    date
  ) => {
    if (!date) {
      return "";
    }

    return new Date(
      date
    ).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatConversationTime = (
    date
  ) => {
    if (!date) {
      return "";
    }

    const value =
      new Date(date);

    const today =
      new Date();

    const isToday =
      value.toDateString() ===
      today.toDateString();

    if (isToday) {
      return value.toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      );
    }

    return value.toLocaleDateString(
      [],
      {
        day: "2-digit",
        month: "short",
      }
    );
  };

  const getLastMessageText = (
    conversation
  ) => {
    const lastMessage =
      conversation.lastMessage;

    if (!lastMessage) {
      return "Start a conversation";
    }

    const senderId =
      getMessageUserId(
        lastMessage.sender
      );

    const prefix =
      senderId === currentUserId
        ? "You: "
        : "";

    if (lastMessage.text) {
      return `${prefix}${lastMessage.text}`;
    }

    if (lastMessage.image) {
      return `${prefix}Sent an image`;
    }

    return "Start a conversation";
  };

  const renderMessageStatus = (
    message
  ) => {
    const senderId =
      getMessageUserId(
        message.sender
      );

    if (
      senderId !== currentUserId
    ) {
      return null;
    }

    if (
      message.status === "seen"
    ) {
      return (
        <span
          className="message-status seen"
          title="Seen"
        >
          <CheckCheck size={15} />
        </span>
      );
    }

    if (
      message.status ===
      "delivered"
    ) {
      return (
        <span
          className="message-status"
          title="Delivered"
        >
          <CheckCheck size={15} />
        </span>
      );
    }

    return (
      <span
        className="message-status"
        title="Sent"
      >
        <Check size={15} />
      </span>
    );
  };

  return (
    <>
      <Navbar />

      <main
        className={
          selectedUser
            ? "messages-page conversation-open"
            : "messages-page"
        }
      >
        <aside className="chat-sidebar">
          <div className="chat-sidebar-header">
            <div>
              <span className="chat-eyebrow">
                <Sparkles size={12} />
                Nexus conversations
              </span>

              <h1>Messages</h1>
            </div>

            <div className="chat-header-icon">
              <MessageCircle
                size={24}
              />
            </div>
          </div>

          <div className="chat-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

            {search && (
              <button
                type="button"
                className="clear-chat-search"
                onClick={() =>
                  setSearch("")
                }
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="conversation-list">
            {loadingChats ? (
              <div className="chat-state-message">
                <LoaderCircle
                  size={22}
                  className="spin"
                />

                <span>
                  Loading conversations
                </span>
              </div>
            ) : filteredConversations
                .length === 0 ? (
              <div className="chat-empty-state">
                <div className="chat-empty-icon">
                  <MessageCircle
                    size={30}
                  />
                </div>

                <h3>
                  {search
                    ? "No matches found"
                    : "No conversations"}
                </h3>

                <p>
                  {search
                    ? "Try searching with another name or username."
                    : "Visit a user profile to start a new conversation."}
                </p>
              </div>
            ) : (
              filteredConversations.map(
                (conversation) => {
                  const person =
                    conversation.otherUser;

                  const personId =
                    getUserId(person);

                  const active =
                    getUserId(
                      selectedUser
                    ) === personId;

                  return (
                    <button
                      type="button"
                      className={
                        active
                          ? "conversation-item active"
                          : "conversation-item"
                      }
                      key={
                        conversation._id ||
                        personId
                      }
                      onClick={() =>
                        handleSelectConversation(
                          conversation
                        )
                      }
                    >
                      <div className="conversation-avatar-wrapper">
                        {person?.profileImage ? (
                          <img
                            className="conversation-avatar"
                            src={`${SERVER_URL}${person.profileImage}`}
                            alt={
                              person.name ||
                              "User"
                            }
                          />
                        ) : (
                          <div className="conversation-avatar-placeholder">
                            {person?.name
                              ?.charAt(0)
                              .toUpperCase() ||
                              "U"}
                          </div>
                        )}

                        <span
                          className={
                            isUserOnline(
                              person
                            )
                              ? "conversation-presence online"
                              : "conversation-presence"
                          }
                        />
                      </div>

                      <div className="conversation-details">
                        <div className="conversation-name-row">
                          <strong>
                            {person?.name ||
                              "Nexus User"}
                          </strong>

                          <time>
                            {formatConversationTime(
                              conversation.updatedAt
                            )}
                          </time>
                        </div>

                        <div className="conversation-preview">
                          <span>
                            {getLastMessageText(
                              conversation
                            )}
                          </span>

                          <small
                            className={
                              isUserOnline(
                                person
                              )
                                ? "online-text"
                                : ""
                            }
                          >
                            {isUserOnline(
                              person
                            )
                              ? "Online now"
                              : `@${
                                  person?.username ||
                                  "user"
                                }`}
                          </small>
                        </div>
                      </div>
                    </button>
                  );
                }
              )
            )}
          </div>
        </aside>

        <section className="chat-window">
          {!selectedUser ? (
            <div className="chat-welcome">
              <div className="chat-welcome-icon">
                <MessageCircle
                  size={42}
                />
              </div>

              <span className="chat-welcome-label">
                Private conversations
              </span>

              <h2>
                Your Nexus messages
              </h2>

              <p>
                Select a conversation to
                connect, share images and
                chat in real time.
              </p>
            </div>
          ) : (
            <>
              <header className="chat-window-header">
                <button
                  type="button"
                  className="chat-back-button"
                  onClick={() =>
                    setSelectedUser(null)
                  }
                  aria-label="Return to conversations"
                >
                  <ArrowLeft size={21} />
                </button>

                <div className="chat-header-avatar-wrapper">
                  {selectedUser.profileImage ? (
                    <img
                      className="chat-header-avatar"
                      src={`${SERVER_URL}${selectedUser.profileImage}`}
                      alt={
                        selectedUser.name
                      }
                    />
                  ) : (
                    <div className="chat-header-avatar-placeholder">
                      {selectedUser.name
                        ?.charAt(0)
                        .toUpperCase() ||
                        "U"}
                    </div>
                  )}

                  <span
                    className={
                      isUserOnline(
                        selectedUser
                      )
                        ? "chat-header-presence online"
                        : "chat-header-presence"
                    }
                  />
                </div>

                <div className="chat-header-info">
                  <h2>
                    {selectedUser.name ||
                      "Nexus User"}
                  </h2>

                  <p
                    className={
                      isUserOnline(
                        selectedUser
                      )
                        ? "online-text"
                        : ""
                    }
                  >
                    {isUserOnline(
                      selectedUser
                    )
                      ? "Online now"
                      : `@${
                          selectedUser.username ||
                          "user"
                        }`}
                  </p>
                </div>
              </header>

              <div className="message-area">
                {loadingMessages ? (
                  <div className="chat-message-loading">
                    <LoaderCircle
                      size={28}
                      className="spin"
                    />

                    <span>
                      Loading messages
                    </span>
                  </div>
                ) : messages.length ===
                  0 ? (
                  <div className="new-conversation-state">
                    <div className="new-conversation-avatar">
                      {selectedUser.profileImage ? (
                        <img
                          src={`${SERVER_URL}${selectedUser.profileImage}`}
                          alt={
                            selectedUser.name
                          }
                        />
                      ) : (
                        <span>
                          {selectedUser.name
                            ?.charAt(0)
                            .toUpperCase() ||
                            "U"}
                        </span>
                      )}
                    </div>

                    <span className="new-chat-label">
                      New connection
                    </span>

                    <h3>
                      Start chatting with{" "}
                      {selectedUser.name}
                    </h3>

                    <p>
                      Send a message, emoji or
                      share an image.
                    </p>
                  </div>
                ) : (
                  messages.map(
                    (message) => {
                      const senderId =
                        getMessageUserId(
                          message.sender
                        );

                      const ownMessage =
                        senderId ===
                        currentUserId;

                      return (
                        <div
                          className={
                            ownMessage
                              ? "message-row own"
                              : "message-row"
                          }
                          key={
                            message._id
                          }
                        >
                          <div
                            className={
                              ownMessage
                                ? "message-bubble own"
                                : "message-bubble"
                            }
                          >
                            {message.image && (
                              <img
                                className="message-image"
                                src={`${SERVER_URL}${message.image}`}
                                alt="Shared attachment"
                                loading="lazy"
                              />
                            )}

                            {message.text && (
                              <p>
                                {
                                  message.text
                                }
                              </p>
                            )}

                            <div className="message-meta">
                              <time>
                                {formatMessageTime(
                                  message.createdAt
                                )}
                              </time>

                              {renderMessageStatus(
                                message
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )
                )}

                <div ref={messagesEndRef} />
              </div>

              {error && (
                <div className="chat-error">
                  <span>{error}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setError("")
                    }
                    aria-label="Dismiss error"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {imagePreview && (
                <div className="message-image-preview">
                  <img
                    src={imagePreview}
                    alt="Selected attachment"
                  />

                  <div>
                    <strong>
                      Image ready
                    </strong>

                    <span>
                      Send it with an optional
                      message
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={
                      removeSelectedImage
                    }
                    aria-label="Remove selected image"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              <form
                className="message-composer"
                onSubmit={
                  handleSendMessage
                }
              >
                <div className="message-extra-actions">
                  <div
                    ref={emojiPickerRef}
                    className="emoji-action-wrapper"
                  >
                    <button
                      type="button"
                      className={
                        showEmojiPicker
                          ? "composer-action-button active"
                          : "composer-action-button"
                      }
                      onClick={() =>
                        setShowEmojiPicker(
                          (previous) =>
                            !previous
                        )
                      }
                      aria-label="Open emoji picker"
                    >
                      <Smile size={21} />
                    </button>

                    {showEmojiPicker && (
                      <div className="chat-emoji-picker">
                        <EmojiPicker
                          theme="dark"
                          width="100%"
                          height={390}
                          onEmojiClick={
                            handleEmojiClick
                          }
                          searchPlaceholder="Search emoji"
                          previewConfig={{
                            showPreview: false,
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="composer-action-button"
                    onClick={() =>
                      imageInputRef.current?.click()
                    }
                    aria-label="Select image"
                  >
                    <Image size={21} />
                  </button>

                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    hidden
                    onChange={
                      handleImageChange
                    }
                  />
                </div>

                <textarea
                  rows="1"
                  maxLength={2000}
                  placeholder={`Message ${
                    selectedUser.name ||
                    "user"
                  }...`}
                  value={text}
                  onChange={(event) => {
                    setText(
                      event.target.value
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      event.key ===
                        "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();

                      handleSendMessage(
                        event
                      );
                    }
                  }}
                />

                <button
                  type="submit"
                  className="send-message-button"
                  disabled={
                    sending ||
                    (!text.trim() &&
                      !image)
                  }
                >
                  {sending ? (
                    <LoaderCircle
                      size={19}
                      className="spin"
                    />
                  ) : (
                    <Send size={19} />
                  )}

                  <span>
                    {sending
                      ? "Sending"
                      : "Send"}
                  </span>
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </>
  );
}

export default Messages;