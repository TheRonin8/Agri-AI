export const ChatBubble = ({ role, content, testId }) => {
  const isUser = role === 'user';
  
  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300`}
      data-testid={testId}
    >
      <div
        className={`max-w-[85%] sm:max-w-[70%] shadow-sm ${
          isUser
            ? 'bg-[#2D5A27] text-white rounded-2xl rounded-tr-none'
            : 'bg-white border border-[#E5E3DB] text-[#1A1D1A] rounded-2xl rounded-tl-none'
        } p-4 sm:p-5`}
      >
        {!isUser && (
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-5 h-5 bg-[#2D5A27]/10 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-[#2D5A27] rounded-full"></div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8A9188]">AgriAdvisor</span>
          </div>
        )}
        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
};