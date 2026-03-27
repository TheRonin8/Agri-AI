export const ChatBubble = ({ role, content, testId }) => {
  const isUser = role === 'user';
  
  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-in`}
      data-testid={testId}
    >
      <div
        className={`max-w-[70%] ${
          isUser
            ? 'bg-[#2D5A27] text-white rounded-2xl rounded-tr-sm'
            : 'bg-[#F0EFEA] border border-[#E5E3DB] text-[#1A1D1A] rounded-2xl rounded-tl-sm'
        } p-4`}
      >
        <p className="text-base leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
};