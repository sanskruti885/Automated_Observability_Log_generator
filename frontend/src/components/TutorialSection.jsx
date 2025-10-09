import React from "react";

export const TutorialSection = ({ title, description, steps, videoUrl }) => {
  return (
    <div className="bg-gradient-card rounded-xl p-6 shadow-card border border-border">
      <h3 className="text-xl font-semibold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground mb-4">{description}</p>
      
      <div className="space-y-3 mb-6">
        {steps.map((step, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-white text-sm font-medium">
              {index + 1}
            </div>
            <p className="text-sm text-foreground">{step}</p>
          </div>
        ))}
      </div>

      <div className="aspect-video rounded-lg overflow-hidden bg-muted">
        <iframe
          src={videoUrl}
          title={title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
};
