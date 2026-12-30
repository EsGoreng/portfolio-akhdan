import React from "react";
import {
  EDITORIAL_BRIDGE_CONTENT,
  type EditorialBridgeContent,
} from "@/config/portfolio";

interface EditorialBridgeSectionProps {
  curtainRef: React.RefObject<HTMLDivElement | null>;
  isRevealed: boolean;
  content?: EditorialBridgeContent;
}

export function EditorialBridgeSection({
  curtainRef,
  isRevealed,
  content = EDITORIAL_BRIDGE_CONTENT,
}: EditorialBridgeSectionProps) {
  return (
    <div
      ref={curtainRef}
      className="curtain-sheet curtain-sheet--upper"
      id="curtainSheet"
    >
      <section
        className={`editorial-bridge${isRevealed ? " is-revealed" : ""}`}
        id="bridgeSection"
        aria-labelledby="bridgeTitle"
      >
        <h2 className="editorial-display" id="bridgeTitle">
          {content.titleLines.map((line, idx) => (
            <span className="line-mask" key={line}>
              <span className="line-inner" data-line-idx={idx}>
                {line}
              </span>
            </span>
          ))}
        </h2>
        <p className="editorial-caption">{content.caption}</p>
      </section>
    </div>
  );
}
