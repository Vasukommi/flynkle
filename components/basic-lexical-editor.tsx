"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type { EditorState, EditorThemeClasses } from "lexical"
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND,
} from "lexical"
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  ListItemNode,
  ListNode,
  $isListNode,
} from "@lexical/list"
import {
  HeadingNode,
  QuoteNode,
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from "@lexical/rich-text"
import { $setBlocksType } from "@lexical/selection"
import { mergeRegister } from "@lexical/utils"
import {
  LexicalComposer,
  type InitialConfigType,
} from "@lexical/react/LexicalComposer"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin"
import { ContentEditable } from "@lexical/react/LexicalContentEditable"
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin"
import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin"
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin"
import { ListPlugin } from "@lexical/react/LexicalListPlugin"
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary"
import {
  Bold,
  Heading,
  Italic,
  List as ListIcon,
  ListOrdered,
  ListX,
  Quote,
  Redo2,
  Undo2,
  Underline,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

const theme: EditorThemeClasses = {
  paragraph: "mb-2",
  heading: {
    h1: "text-3xl font-semibold",
    h2: "text-2xl font-semibold",
    h3: "text-xl font-semibold",
    h4: "text-lg font-semibold",
  },
  quote: "border-l-2 border-border pl-4 italic text-muted-foreground",
  list: {
    ul: "list-disc list-outside pl-6",
    ol: "list-decimal list-outside pl-6",
    listitem: "my-1",
  },
  text: {
    bold: "font-semibold",
    italic: "italic",
    underline: "underline decoration-2 underline-offset-4",
  },
}

const baseConfig: InitialConfigType = {
  namespace: "flynkle-basic-editor",
  theme,
  nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode],
  onError(error: unknown) {
    throw error
  },
}

const toolbarButtonClass =
  "h-9 w-9 rounded-md p-0 transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:transition-colors"

type BasicLexicalEditorProps = {
  initialValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  className?: string
}

type BlockType =
  | "paragraph"
  | "quote"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "bullet"
  | "number"
  | "check"

export function BasicLexicalEditor({
  initialValue = "",
  onChange,
  placeholder = "Start writing your story...",
  className,
}: BasicLexicalEditorProps) {
  const [wordCount, setWordCount] = useState(0)
  const [characterCount, setCharacterCount] = useState(0)

  const initialConfig = useMemo<InitialConfigType>(() => {
    return {
      ...baseConfig,
      editorState() {
        if (!initialValue) return
        const root = $getRoot()
        root.clear()
        const lines = initialValue.split(/\n/)
        lines.forEach((line) => {
          const paragraph = $createParagraphNode()
          if (line.length > 0) {
            paragraph.append($createTextNode(line))
          }
          root.append(paragraph)
        })
      },
    }
  }, [initialValue])

  const handleChange = useCallback(
    (editorState: EditorState) => {
      editorState.read(() => {
        const root = $getRoot()
        const text = root.getTextContent()
        setCharacterCount(text.length)
        const words = text.trim().split(/\s+/).filter(Boolean)
        setWordCount(words.length)
        onChange?.(text)
      })
    },
    [onChange]
  )

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className={cn("flex flex-col gap-3", className)}>
        <ToolbarPlugin />
        <div className="relative min-h-[280px] rounded-lg border bg-background">
          <RichTextPlugin
            contentEditable={
              <ContentEditable className="min-h-[240px] px-4 py-3 text-base leading-relaxed focus:outline-none" />
            }
            placeholder={<Placeholder text={placeholder} />}
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
          <AutoFocusPlugin />
          <OnChangePlugin onChange={handleChange} />
        </div>
        <div className="flex items-center justify-end gap-4 text-sm text-muted-foreground">
          <span>Words: {wordCount}</span>
          <span>Characters: {characterCount}</span>
        </div>
      </div>
    </LexicalComposer>
  )
}

function ToolbarPlugin() {
  const [editor] = useLexicalComposerContext()
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  const [isUnderline, setIsUnderline] = useState(false)
  const [blockType, setBlockType] = useState<BlockType>("paragraph")

  const isHeading = blockType === "h1" || blockType === "h2" || blockType === "h3" || blockType === "h4"
  const isQuote = blockType === "quote"
  const isBulletList = blockType === "bullet"
  const isOrderedList = blockType === "number"

  const updateToolbar = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) {
      setIsBold(false)
      setIsItalic(false)
      setIsUnderline(false)
      setBlockType("paragraph")
      return
    }

    setIsBold(selection.hasFormat("bold"))
    setIsItalic(selection.hasFormat("italic"))
    setIsUnderline(selection.hasFormat("underline"))

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    if ($isListNode(element)) {
      setBlockType(element.getListType() as BlockType)
      return
    }

    const parent = element.getParent()
    if (parent && $isListNode(parent)) {
      setBlockType(parent.getListType() as BlockType)
      return
    }

    if ($isHeadingNode(element)) {
      setBlockType(element.getTag() as BlockType)
      return
    }

    if ($isQuoteNode(element)) {
      setBlockType("quote")
      return
    }

    setBlockType("paragraph")
  }, [])

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => {
          updateToolbar()
        })
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          editor.getEditorState().read(() => {
            updateToolbar()
          })
          return false
        },
        COMMAND_PRIORITY_LOW
      )
    )
  }, [editor, updateToolbar])

  const toggleHeading = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      if (isHeading) {
        $setBlocksType(selection, () => $createParagraphNode())
      } else {
        $setBlocksType(selection, () => $createHeadingNode("h2"))
      }
    })
  }, [editor, isHeading])

  const toggleQuote = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      if (isQuote) {
        $setBlocksType(selection, () => $createParagraphNode())
      } else {
        $setBlocksType(selection, () => $createQuoteNode())
      }
    })
  }, [editor, isQuote])

  const toggleBulletList = useCallback(() => {
    if (isBulletList) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
    } else {
      editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
    }
  }, [editor, isBulletList])

  const toggleOrderedList = useCallback(() => {
    if (isOrderedList) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
    } else {
      editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
    }
  }, [editor, isOrderedList])

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg border bg-muted/40 px-2 py-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={toolbarButtonClass}
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        title="Undo"
      >
        <Undo2 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={toolbarButtonClass}
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        title="Redo"
      >
        <Redo2 className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isBold && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isItalic && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
        title="Italic"
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isUnderline && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
        title="Underline"
      >
        <Underline className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isHeading && "bg-primary/15 text-primary shadow-sm")}
        onClick={toggleHeading}
        title="Toggle heading"
      >
        <Heading className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isQuote && "bg-primary/15 text-primary shadow-sm")}
        onClick={toggleQuote}
        title="Toggle quote"
      >
        <Quote className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isBulletList && "bg-primary/15 text-primary shadow-sm")}
        onClick={toggleBulletList}
        title="Toggle bullet list"
      >
        <ListIcon className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isOrderedList && "bg-primary/15 text-primary shadow-sm")}
        onClick={toggleOrderedList}
        title="Toggle ordered list"
      >
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, (isBulletList || isOrderedList) && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)}
        title="Remove list"
      >
        <ListX className="h-4 w-4" />
      </Button>
    </div>
  )
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute left-4 top-3 text-sm text-muted-foreground">
      {text}
    </div>
  )
}
