export const PredictionCard = ({ type, result, confidence, alternatives, testId }) => {
  return (
    <div
      className="bg-white border border-[#E5E3DB] rounded-xl p-6"
      data-testid={testId}
    >
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-4">
        Recommended {type}
      </p>
      
      <div className="mb-4">
        <h3 className="text-2xl font-medium text-[#1A1D1A] mb-2" style={{ fontFamily: 'Cabinet Grotesk' }}>
          {result || 'No data'}
        </h3>
        <div className="w-full bg-[#F0EFEA] rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-[#2D5A27] rounded-full transition-all duration-500"
            style={{ width: `${(confidence || 0) * 100}%` }}
          />
        </div>
        <p className="text-sm text-[#8A9188] mt-2">
          {confidence ? `${(confidence * 100).toFixed(1)}% confidence` : 'Waiting for data...'}
        </p>
      </div>
      
      {alternatives && alternatives.length > 1 && (
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-2">
            Alternatives
          </p>
          <div className="space-y-2">
            {alternatives.slice(1, 3).map((alt, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm text-[#5C625A]">{alt.crop || alt.fertilizer}</span>
                <span className="text-xs text-[#8A9188]">{(alt.confidence * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};