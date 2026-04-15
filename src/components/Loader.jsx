import { Loader2 } from "lucide-react";

export const Loader = ({ fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center space-y-2">
      <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      <span className="text-gray-500 font-medium">Loading...</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return <div className="py-10">{content}</div>;
};
