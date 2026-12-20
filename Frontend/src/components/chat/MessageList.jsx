import { Fragment } from "react";
import { useChatStore } from "../../store/useChatStore";
import useScrollToBottom from "../../hooks/useScrollToBottom";
import { MessageBubble } from "./MessageBubble";
import { NoConversationPlaceholder } from "./NoConversationPlaceholder";
import { useSelectedConversation } from "../../hooks/useSelectedConversation";

export function MessageList() {
  const { activeConversation, activeConversationId } = useSelectedConversation();

  const loading = useChatStore(state => state.isMessagesLoading);
  const lastMessageId = activeConversation?.messages.at(-1)?.id;
  const messagesScrollRef = useScrollToBottom(activeConversationId, lastMessageId);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {activeConversation ? (
        <div
          ref={messagesScrollRef}
          className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2 py-3 sm:px-3 sm:py-4"
        >
          {!activeConversation.messages.length && <p className="text-center text-sm text-muted">{loading ? "Loading messages…" : "Send a message to start the conversation."}</p>}
          {activeConversation.messages.map((message, index, messages) => (
            <Fragment key={message.id}>
              {message.day !== messages[index - 1]?.day && <p className="my-3 text-center text-xs text-muted">{message.day}</p>}
              <MessageBubble message={message} />
            </Fragment>
          ))}
        </div>
      ) : (
        <NoConversationPlaceholder />
      )}
    </div>
  );
}
