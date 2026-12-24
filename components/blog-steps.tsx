"use client";

import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

type StepElementProps = {
  "data-blog-step-title"?: string;
  children?: ReactNode;
};

export function BlogSteps({
  title,
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  const steps = Children.toArray(children).filter(
    isValidElement
  ) as Array<ReactElement<StepElementProps>>;

  if (steps.length === 0) {
    return <>{children}</>;
  }

  return (
    <div className="blog-steps">
      {title && <div className="blog-steps-title">{title}</div>}
      <ol className="blog-steps-list">
        {steps.map((step, index) => {
          const stepTitle = step.props["data-blog-step-title"];
          return (
            <li key={`${stepTitle || "step"}-${index}`} className="blog-step">
              <div className="blog-step-header">
                <span className="blog-step-number" aria-hidden="true">
                  {index + 1}
                </span>
                {stepTitle ? (
                  <span className="blog-step-title">{stepTitle}</span>
                ) : (
                  <span className="sr-only">Step {index + 1}</span>
                )}
              </div>
              <div className="blog-step-body">{step.props.children}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default BlogSteps;
