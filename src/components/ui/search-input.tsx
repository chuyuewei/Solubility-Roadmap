import * as React from "react";
import { Search } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<InputProps, "type"> {
  shortcut?: string[];
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, shortcut, ...props }, ref) => (
    <div className={cn("ui-search-input", props.disabled && "is-disabled")}>
      <Search size={15} aria-hidden="true" />
      <Input ref={ref} type="search" className={cn("ui-search-input-field", className)} {...props} />
      {shortcut?.length ? <KeyboardShortcut keys={shortcut} /> : null}
    </div>
  ),
);
SearchInput.displayName = "SearchInput";
