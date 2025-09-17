"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type { FormEvent } from "react"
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
import { AutoLinkNode, LinkNode, TOGGLE_LINK_COMMAND, $isLinkNode } from "@lexical/link"
import {
  HeadingNode,
  QuoteNode,
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from "@lexical/rich-text"
import {
  $createCodeNode,
  $isCodeNode,
  CodeHighlightNode,
  CodeNode,
  DEFAULT_CODE_LANGUAGE,
  getCodeLanguageOptions,
  registerCodeHighlighting,
  normalizeCodeLang,
} from "@lexical/code"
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
  AutoLinkPlugin,
  createLinkMatcherWithRegExp,
  type LinkMatcher,
} from "@lexical/react/LexicalAutoLinkPlugin"
import {
  INSERT_HORIZONTAL_RULE_COMMAND,
  HorizontalRuleNode,
} from "@lexical/react/LexicalHorizontalRuleNode"
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin"
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin"
import "@/lib/prism-languages"
import {
  Bold,
  Code,
  Italic,
  Link2,
  List as ListIcon,
  ListOrdered,
  ListX,
  Quote,
  Redo2,
  Strikethrough,
  Unlink,
  Undo2,
  Underline,
  Minus,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
  code: "rounded-lg bg-muted/60 p-4 font-mono text-sm leading-relaxed shadow-inner overflow-x-auto",
  list: {
    ul: "list-disc list-outside pl-6",
    ol: "list-decimal list-outside pl-6",
    listitem: "my-1",
  },
  link: "text-primary underline decoration-2 underline-offset-4 hover:text-primary/80",
  text: {
    bold: "font-semibold",
    italic: "italic",
    underline: "underline decoration-2 underline-offset-4",
    strikethrough: "line-through",
    code: "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.95em]",
  },
}

const baseConfig: InitialConfigType = {
  namespace: "flynkle-basic-editor",
  theme,
  nodes: [
    HeadingNode,
    QuoteNode,
    ListNode,
    ListItemNode,
    LinkNode,
    CodeNode,
    CodeHighlightNode,
    AutoLinkNode,
    HorizontalRuleNode,
  ],
  onError(error: unknown) {
    throw error
  },
}

const toolbarButtonClass =
  "h-9 w-9 rounded-md p-0 transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:transition-colors"

const createSanitizedMatcher = (
  regExp: RegExp,
  urlTransformer?: (text: string) => string
): LinkMatcher => {
  const baseMatcher = createLinkMatcherWithRegExp(regExp, urlTransformer)
  return (text: string) => {
    const match = baseMatcher(text)
    if (!match) return null
    const safeUrl = sanitizeUrl(match.url)
    if (!safeUrl) return null
    return {
      ...match,
      url: safeUrl,
    }
  }
}

const AUTO_LINK_MATCHERS: LinkMatcher[] = [
  createSanitizedMatcher(/(?:https?:\/\/|ftp:\/\/)[^\s]+/i),
  createSanitizedMatcher(/www\.[^\s]+/i, (text) => `https://${text}`),
  createSanitizedMatcher(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i,
    (text) => `mailto:${text}`
  ),
]

const CODE_LANGUAGE_OPTIONS = getCodeLanguageOptions()
const DEFAULT_NORMALIZED_CODE_LANGUAGE = normalizeCodeLang(DEFAULT_CODE_LANGUAGE)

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
  | "code"

export function BasicLexicalEditor({
  initialValue = "",
  onChange,
  placeholder = "Start writing your story...",
  className,
}: BasicLexicalEditorProps) {
  const [wordCount, setWordCount] = useState(0)
  const [characterCount, setCharacterCount] = useState(0)
  const [readingTime, setReadingTime] = useState("0 min")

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
        const minutesEstimate = words.length === 0 ? 0 : words.length / 200
        if (words.length === 0) {
          setReadingTime("0 min")
        } else if (minutesEstimate < 1) {
          setReadingTime("< 1 min")
        } else {
          setReadingTime(`${Math.ceil(minutesEstimate)} min`)
        }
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
              <ContentEditable
                aria-label="Story editor"
                className="min-h-[240px] px-4 py-3 text-base leading-relaxed focus:outline-none"
              />
            }
            placeholder={<Placeholder text={placeholder} />}
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
          <LinkPlugin validateUrl={(url) => sanitizeUrl(url) !== ""} />
          <AutoLinkPlugin matchers={AUTO_LINK_MATCHERS} />
          <HorizontalRulePlugin />
          <AutoFocusPlugin />
          <OnChangePlugin onChange={handleChange} />
        </div>
        <div className="flex items-center justify-end gap-4 text-sm text-muted-foreground">
          <span>Words: {wordCount}</span>
          <span>Characters: {characterCount}</span>
          <span>Reading time: {readingTime}</span>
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
  const [isStrikethrough, setIsStrikethrough] = useState(false)
  const [isCode, setIsCode] = useState(false)
  const [isLink, setIsLink] = useState(false)
  const [currentLinkUrl, setCurrentLinkUrl] = useState("")
  const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false)
  const [pendingLinkUrl, setPendingLinkUrl] = useState("")
  const [blockType, setBlockType] = useState<BlockType>("paragraph")
  const [codeLanguage, setCodeLanguage] = useState<string>(
    DEFAULT_NORMALIZED_CODE_LANGUAGE
  )

  const isQuote = blockType === "quote"
  const isBulletList = blockType === "bullet"
  const isOrderedList = blockType === "number"
  const isCodeBlock = blockType === "code"

  const resetCodeLanguage = useCallback(() => {
    setCodeLanguage(DEFAULT_NORMALIZED_CODE_LANGUAGE)
  }, [])

  const applyBlockState = useCallback(
    (type: BlockType, language?: string) => {
      setBlockType(type)
      if (type === "code") {
        setCodeLanguage(normalizeCodeLang(language ?? DEFAULT_CODE_LANGUAGE))
      } else {
        resetCodeLanguage()
      }
    },
    [resetCodeLanguage]
  )

  useEffect(() => {
    return registerCodeHighlighting(editor)
  }, [editor])

  const updateToolbar = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) {
      setIsBold(false)
      setIsItalic(false)
      setIsUnderline(false)
      setIsStrikethrough(false)
      setIsCode(false)
      setIsLink(false)
      setCurrentLinkUrl("")
      applyBlockState("paragraph")
      return
    }

    setIsBold(selection.hasFormat("bold"))
    setIsItalic(selection.hasFormat("italic"))
    setIsUnderline(selection.hasFormat("underline"))
    setIsStrikethrough(selection.hasFormat("strikethrough"))
    setIsCode(selection.hasFormat("code"))
    setIsLink(false)
    setCurrentLinkUrl("")

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    if ($isListNode(element)) {
      applyBlockState(element.getListType() as BlockType)
      return
    }

    const parent = element.getParent()
    if (parent && $isListNode(parent)) {
      applyBlockState(parent.getListType() as BlockType)
      return
    }

    if ($isHeadingNode(element)) {
      applyBlockState(element.getTag() as BlockType)
      return
    }

    if ($isCodeNode(element)) {
      const language = element.getLanguage() ?? DEFAULT_CODE_LANGUAGE
      applyBlockState("code", language)
      return
    }

    if ($isQuoteNode(element)) {
      applyBlockState("quote")
      return
    }

    if ($isLinkNode(anchorNode)) {
      setIsLink(true)
      setCurrentLinkUrl(anchorNode.getURL())
    } else {
      const parent = anchorNode.getParent()
      if (parent && $isLinkNode(parent)) {
        setIsLink(true)
        setCurrentLinkUrl(parent.getURL())
      }
    }

    applyBlockState("paragraph")
  }, [applyBlockState])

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

  useEffect(() => {
    if (!isLink) {
      setIsLinkPopoverOpen(false)
    }
  }, [isLink])

  const toggleQuote = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      if (isQuote) {
        $setBlocksType(selection, () => $createParagraphNode())
        applyBlockState("paragraph")
      } else {
        $setBlocksType(selection, () => $createQuoteNode())
        applyBlockState("quote")
      }
    })
  }, [applyBlockState, editor, isQuote])

  const toggleBulletList = useCallback(() => {
    if (isBulletList) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      applyBlockState("paragraph")
    } else {
      editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
      applyBlockState("bullet")
    }
  }, [applyBlockState, editor, isBulletList])

  const toggleOrderedList = useCallback(() => {
    if (isOrderedList) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      applyBlockState("paragraph")
    } else {
      editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
      applyBlockState("number")
    }
  }, [applyBlockState, editor, isOrderedList])

  const handleBlockFormatChange = useCallback(
    (nextBlockType: BlockType) => {
      if (nextBlockType === "bullet") {
        if (!isBulletList) {
          editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
        }
        applyBlockState("bullet")
        return
      }

      if (nextBlockType === "number") {
        if (!isOrderedList) {
          editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
        }
        applyBlockState("number")
        return
      }

      if (isBulletList || isOrderedList) {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      }

      editor.update(() => {
        const selection = $getSelection()
        if (!$isRangeSelection(selection)) return

        switch (nextBlockType) {
          case "paragraph": {
            $setBlocksType(selection, () => $createParagraphNode())
            break
          }
          case "quote": {
            $setBlocksType(selection, () => $createQuoteNode())
            break
          }
          case "code": {
            $setBlocksType(selection, () => $createCodeNode())
            break
          }
          case "h1":
          case "h2":
          case "h3":
          case "h4": {
            $setBlocksType(selection, () => $createHeadingNode(nextBlockType))
            break
          }
        }
      })

      applyBlockState(nextBlockType)
    },
    [applyBlockState, editor, isBulletList, isOrderedList]
  )

  const handleCodeLanguageChange = useCallback(
    (nextLanguage: string) => {
      const normalized = normalizeCodeLang(nextLanguage)
      setCodeLanguage(normalized)
      editor.update(() => {
        const selection = $getSelection()
        if (!$isRangeSelection(selection)) return
        const topLevelElement = selection.anchor
          .getNode()
          .getTopLevelElementOrThrow()
        if ($isCodeNode(topLevelElement)) {
          topLevelElement.setLanguage(normalized)
        }
      })
    },
    [editor]
  )

  const applyLink = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const sanitized = sanitizeUrl(pendingLinkUrl)
      editor.focus(() => {
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, sanitized || null)
      })
      setIsLinkPopoverOpen(false)
    },
    [editor, pendingLinkUrl]
  )

  const removeLink = useCallback(() => {
    editor.focus(() => {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, null)
    })
    setPendingLinkUrl("")
    setIsLinkPopoverOpen(false)
  }, [editor])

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
      <Select value={blockType} onValueChange={(value) => handleBlockFormatChange(value as BlockType)}>
        <SelectTrigger size="sm" className="h-9 min-w-[7.5rem] justify-start px-2">
          <SelectValue placeholder="Paragraph" />
        </SelectTrigger>
        <SelectContent align="start" className="min-w-[8.5rem]">
          <SelectItem value="paragraph">Paragraph</SelectItem>
          <SelectItem value="h1">Heading 1</SelectItem>
          <SelectItem value="h2">Heading 2</SelectItem>
          <SelectItem value="h3">Heading 3</SelectItem>
          <SelectItem value="h4">Heading 4</SelectItem>
          <SelectItem value="quote">Quote</SelectItem>
          <SelectItem value="bullet">Bulleted list</SelectItem>
          <SelectItem value="number">Numbered list</SelectItem>
          <SelectItem value="code">Code block</SelectItem>
        </SelectContent>
      </Select>
      {isCodeBlock && (
        <Select value={codeLanguage} onValueChange={handleCodeLanguageChange}>
          <SelectTrigger size="sm" className="h-9 min-w-[7.5rem] justify-start px-2">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent align="start" className="min-w-[8.5rem]">
            {CODE_LANGUAGE_OPTIONS.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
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
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isStrikethrough && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}
        title="Strikethrough"
      >
        <Strikethrough className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(toolbarButtonClass, isCode && "bg-primary/15 text-primary shadow-sm")}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
        title="Inline code"
      >
        <Code className="h-4 w-4" />
      </Button>
      <Popover
        open={isLinkPopoverOpen}
        onOpenChange={(open) => {
          setIsLinkPopoverOpen(open)
          if (open) {
            setPendingLinkUrl(currentLinkUrl)
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(toolbarButtonClass, isLink && "bg-primary/15 text-primary shadow-sm")}
            onMouseDown={(event) => event.preventDefault()}
            title={isLink ? "Edit link" : "Insert link"}
          >
            <Link2 className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" sideOffset={8} align="start">
          <form className="flex flex-col gap-2" onSubmit={applyLink}>
            <div className="flex flex-col gap-1">
              <Label htmlFor="basic-editor-link">Link URL</Label>
              <Input
                id="basic-editor-link"
                placeholder="https://example.com"
                value={pendingLinkUrl}
                onChange={(event) => setPendingLinkUrl(event.target.value)}
                autoFocus
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              {isLink && (
                <Button type="button" variant="ghost" size="sm" onClick={removeLink}>
                  <Unlink className="mr-1 h-4 w-4" /> Remove
                </Button>
              )}
              <Button type="submit" size="sm">
                Apply
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
      <Separator orientation="vertical" className="mx-1 h-6" />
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
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={toolbarButtonClass}
        onClick={() => {
          editor.focus(() => {
            editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined)
          })
          setBlockType("paragraph")
        }}
        title="Insert divider"
      >
        <Minus className="h-4 w-4" />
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

function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ""

  try {
    const protocolMatch = /^([a-zA-Z][a-zA-Z\d+\-.]*):/.exec(trimmed)
    if (protocolMatch) {
      const protocol = protocolMatch[1].toLowerCase()
      if (protocol === "javascript" || protocol === "data") {
        return ""
      }
      return trimmed
    }
    return `https://${trimmed}`
  } catch (error) {
    console.error("Failed to sanitize URL", error)
    return ""
  }
}
