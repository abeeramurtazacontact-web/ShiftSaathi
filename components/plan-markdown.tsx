import { cn } from "@/lib/utils";

/** Render inline **bold** spans. */
function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

/**
 * Minimal, dependency-free markdown renderer for the generated move plan.
 * Supports headings, bullet lists and inline bold — enough for our output.
 */
export function PlanMarkdown({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  const lines = markdown.split("\n");
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={key} className="ml-1 space-y-1.5">
        {listBuffer.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted-foreground">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (line.startsWith("- ")) {
      listBuffer.push(line.slice(2));
      return;
    }
    flushList(`list-${index}`);

    if (!line) return;
    if (line.startsWith("### ")) {
      blocks.push(
        <h4 key={index} className="pt-2 text-sm font-semibold">
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h3 key={index} className="pt-4 text-base font-semibold text-primary">
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith("# ")) {
      blocks.push(
        <h2 key={index} className="text-xl font-bold">
          {renderInline(line.slice(2))}
        </h2>
      );
    } else {
      blocks.push(
        <p key={index} className="text-sm text-muted-foreground">
          {renderInline(line)}
        </p>
      );
    }
  });
  flushList("list-final");

  return <div className={cn("space-y-2", className)}>{blocks}</div>;
}
