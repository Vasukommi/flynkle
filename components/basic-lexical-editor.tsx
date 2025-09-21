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
  Type,
  Palette,
  Settings,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  FileText,
  Clock,
  Target,
  BookOpen,
  Zap,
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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const theme: EditorThemeClasses = {
  paragraph: "mb-3 leading-relaxed",
  heading: {
    h1: "text-3xl font-bold mb-4 mt-6 text-foreground",
    h2: "text-2xl font-bold mb-3 mt-5 text-foreground",
    h3: "text-xl font-semibold mb-3 mt-4 text-foreground",
    h4: "text-lg font-semibold mb-2 mt-3 text-foreground",
  },
  quote: "border-l-4 border-primary/30 bg-muted/30 rounded-r-lg pl-4 py-3 my-4 italic text-muted-foreground",
  code: "rounded-xl bg-slate-900 dark:bg-slate-800 p-5 font-mono text-sm leading-relaxed shadow-lg overflow-x-auto border",
  list: {
    ul: "list-disc list-outside pl-6 space-y-1 my-3",
    ol: "list-decimal list-outside pl-6 space-y-1 my-3",
    listitem: "my-1 leading-relaxed",
  },
  link: "text-primary underline decoration-2 underline-offset-4 hover:text-primary/80 transition-colors",
  text: {
    bold: "font-semibold",
    italic: "italic",
    underline: "underline decoration-2 underline-offset-4",
    strikethrough: "line-through",
    code: "rounded-md bg-muted/80 px-2 py-0.5 font-mono text-[0.9em] border",
  },
}

const baseConfig: InitialConfigType = {
  namespace: "flynkle-enhanced-editor",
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
    console.error("Lexical editor error:", error)
  },
}

const toolbarButtonClass =
  "h-8 w-8 rounded-md p-0 transition-all duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring"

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
  // Academic URLs
  createSanitizedMatcher(/doi:10\.\d{4,}\/[^\s]+/i, (text) => `https://doi.org/${text.replace('doi:', '')}`),
  createSanitizedMatcher(/arxiv:\d{4}\.\d{4,5}/i, (text) => `https://arxiv.org/abs/${text.replace('arxiv:', '')}`),
]

const CODE_LANGUAGE_OPTIONS = getCodeLanguageOptions()
const DEFAULT_NORMALIZED_CODE_LANGUAGE = normalizeCodeLang(DEFAULT_CODE_LANGUAGE)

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

type BasicLexicalEditorProps = {
  initialValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  className?: string
  showStats?: boolean
  showMinimap?: boolean
  autoSave?: boolean
  researchMode?: boolean
}

// Enhanced Writing Analytics Component
function WritingAnalytics({
  wordCount,
  characterCount,
  readingTime,
  paragraphCount,
  sentenceCount
}: {
  wordCount: number
  characterCount: number
  readingTime: string
  paragraphCount: number
  sentenceCount: number
}) {
  const complexity = useMemo(() => {
    if (wordCount === 0) return 0
    const avgWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0
    if (avgWordsPerSentence < 15) return 1 // Simple
    if (avgWordsPerSentence < 25) return 2 // Moderate
    return 3 // Complex
  }, [wordCount, sentenceCount])

  const complexityLabels = ["Simple", "Moderate", "Complex"]
  const complexityColors = ["text-green-600", "text-yellow-600", "text-red-600"]

  return (
    <Card className="border-0 bg-muted/30">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            Writing Analytics
          </h4>
          <Badge variant="outline" className={complexity > 0 ? complexityColors[complexity - 1] : ""}>
            {complexity > 0 ? complexityLabels[complexity - 1] : "N/A"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Words</span>
              <span className="font-medium">{wordCount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Characters</span>
              <span className="font-medium">{characterCount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reading time</span>
              <span className="font-medium">{readingTime}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Paragraphs</span>
              <span className="font-medium">{paragraphCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sentences</span>
              <span className="font-medium">{sentenceCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg/sentence</span>
              <span className="font-medium">
                {sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0}
              </span>
            </div>
          </div>
        </div>

        {/* Reading Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>Academic article length</span>
            <span>{Math.round((wordCount / 8000) * 100)}%</span>
          </div>
          <Progress value={Math.min((wordCount / 8000) * 100, 100)} className="h-1.5" />
        </div>
      </CardContent>
    </Card>
  )
}

export function BasicLexicalEditor({
  initialValue = "",
  onChange,
  placeholder = "Start writing your research...",
  className,
  showStats = true,
  showMinimap = false,
  autoSave = false,
  researchMode = false,
}: BasicLexicalEditorProps) {
  const [wordCount, setWordCount] = useState(0)
  const [characterCount, setCharacterCount] = useState(0)
  const [paragraphCount, setParagraphCount] = useState(0)
  const [sentenceCount, setSentenceCount] = useState(0)
  const [readingTime, setReadingTime] = useState("0 min")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showToolbar, setShowToolbar] = useState(true)
  const [focusMode, setFocusMode] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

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

        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0)
        setParagraphCount(paragraphs.length)

        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
        setSentenceCount(sentences.length)

        const minutesEstimate = words.length === 0 ? 0 : words.length / 200
        if (words.length === 0) {
          setReadingTime("0 min")
        } else if (minutesEstimate < 1) {
          setReadingTime("< 1 min")
        } else {
          setReadingTime(`${Math.ceil(minutesEstimate)} min`)
        }

        onChange?.(text)

        // Auto-save simulation
        if (autoSave && text.length > 0) {
          setLastSaved(new Date())
        }
      })
    },
    [onChange, autoSave]
  )

  return (
    <TooltipProvider>
      <LexicalComposer initialConfig={initialConfig}>
        <div
          className={cn(
            "flex flex-col transition-all duration-300",
            isFullscreen && "fixed inset-0 z-50 bg-background p-4",
            focusMode && "max-w-4xl mx-auto",
            className
          )}
        >
          {/* Enhanced Header */}
          <div className="flex items-center justify-between p-2 border-b bg-muted/20">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Research Editor</span>
              {researchMode && (
                <Badge variant="outline" className="text-xs">
                  Research Mode
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1">
              {autoSave && lastSaved && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mr-3">
                  <Clock className="h-3 w-3" />
                  Saved {lastSaved.toLocaleTimeString()}
                </div>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFocusMode(!focusMode)}
                    className="h-7 w-7 p-0"
                  >
                    <Target className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Focus mode</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowToolbar(!showToolbar)}
                    className="h-7 w-7 p-0"
                  >
                    {showToolbar ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Toggle toolbar</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="h-7 w-7 p-0"
                  >
                    {isFullscreen ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Toggle fullscreen</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Enhanced Toolbar */}
          {showToolbar && <EnhancedToolbarPlugin />}

          <div className="flex gap-4 flex-1">
            {/* Main Editor */}
            <div className="flex-1 flex flex-col">
              <div className={cn(
                "relative min-h-[400px] rounded-lg border bg-background flex-1",
                focusMode && "border-2 border-primary/20 shadow-lg"
              )}>
                <RichTextPlugin
                  contentEditable={
                    <ContentEditable
                      aria-label="Enhanced research editor"
                      className={cn(
                        "min-h-[360px] px-6 py-6 text-base leading-relaxed focus:outline-none resize-none",
                        focusMode && "text-lg leading-loose px-12 py-12"
                      )}
                      style={{ minHeight: isFullscreen ? "calc(100vh - 200px)" : "400px" }}
                    />
                  }
                  placeholder={<EnhancedPlaceholder text={placeholder} focusMode={focusMode} />}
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
            </div>

            {/* Side Panel */}
            {showStats && !focusMode && (
              <div className="w-80 space-y-4">
                <WritingAnalytics
                  wordCount={wordCount}
                  characterCount={characterCount}
                  readingTime={readingTime}
                  paragraphCount={paragraphCount}
                  sentenceCount={sentenceCount}
                />

                {researchMode && (
                  <Card className="border-0 bg-muted/30">
                    <CardContent className="p-4">
                      <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                        <BookOpen className="h-4 w-4" />
                        Research Tools
                      </h4>
                      <div className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <Zap className="h-3 w-3 mr-2" />
                          AI Suggestions
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <FileText className="h-3 w-3 mr-2" />
                          Citations
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <Target className="h-3 w-3 mr-2" />
                          Grammar Check
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </LexicalComposer>
    </TooltipProvider>
  )
}

function EnhancedToolbarPlugin() {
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
    <div className="flex flex-wrap items-center gap-1 rounded-lg border bg-gradient-to-r from-muted/40 to-muted/60 px-3 py-2 shadow-sm">
      {/* History */}
      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={toolbarButtonClass}
              onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
            >
              <Undo2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={toolbarButtonClass}
              onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="mx-2 h-6" />

      {/* Block Format */}
      <div className="flex items-center gap-2">
        <Select value={blockType} onValueChange={(value) => handleBlockFormatChange(value as BlockType)}>
          <SelectTrigger size="sm" className="h-8 min-w-[8rem] justify-start px-3 bg-background/50">
            <Type className="h-3 w-3 mr-1" />
            <SelectValue placeholder="Style" />
          </SelectTrigger>
          <SelectContent align="start" className="min-w-[9rem]">
            <SelectItem value="paragraph">Paragraph</SelectItem>
            <SelectItem value="h1">Heading 1</SelectItem>
            <SelectItem value="h2">Heading 2</SelectItem>
            <SelectItem value="h3">Heading 3</SelectItem>
            <SelectItem value="h4">Heading 4</SelectItem>
            <SelectItem value="quote">Quote</SelectItem>
            <SelectItem value="bullet">• Bullet list</SelectItem>
            <SelectItem value="number">1. Numbered list</SelectItem>
            <SelectItem value="code">Code block</SelectItem>
          </SelectContent>
        </Select>

        {isCodeBlock && (
          <Select value={codeLanguage} onValueChange={handleCodeLanguageChange}>
            <SelectTrigger size="sm" className="h-8 min-w-[7rem] justify-start px-3 bg-background/50">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent align="start" className="min-w-[8rem]">
              {CODE_LANGUAGE_OPTIONS.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Separator orientation="vertical" className="mx-2 h-6" />

      {/* Text Formatting */}
      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isBold && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
            >
              <Bold className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Bold (Ctrl+B)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isItalic && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
            >
              <Italic className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Italic (Ctrl+I)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isUnderline && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
            >
              <Underline className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Underline (Ctrl+U)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isStrikethrough && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}
            >
              <Strikethrough className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Strikethrough</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isCode && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
            >
              <Code className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Inline code (`)</TooltipContent>
        </Tooltip>
      </div>

      {/* Link */}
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
            className={cn(
              toolbarButtonClass,
              isLink && "bg-primary/20 text-primary shadow-sm"
            )}
            onMouseDown={(event) => event.preventDefault()}
          >
            <Link2 className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" sideOffset={8} align="start">
          <form className="flex flex-col gap-3" onSubmit={applyLink}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="enhanced-editor-link" className="text-sm font-medium">
                Link URL
              </Label>
              <Input
                id="enhanced-editor-link"
                placeholder="https://example.com or doi:10.1000/..."
                value={pendingLinkUrl}
                onChange={(event) => setPendingLinkUrl(event.target.value)}
                autoFocus
                className="text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Supports URLs, DOIs, and arXiv links
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              {isLink && (
                <Button type="button" variant="ghost" size="sm" onClick={removeLink}>
                  <Unlink className="mr-2 h-3 w-3" />
                  Remove
                </Button>
              )}
              <Button type="submit" size="sm">
                Apply Link
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="mx-2 h-6" />

      {/* Lists and Quote */}
      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isQuote && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={toggleQuote}
            >
              <Quote className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Quote block</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isBulletList && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={toggleBulletList}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Bullet list</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                toolbarButtonClass,
                isOrderedList && "bg-primary/20 text-primary shadow-sm"
              )}
              onClick={toggleOrderedList}
            >
              <ListOrdered className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Numbered list</TooltipContent>
        </Tooltip>

        {(isBulletList || isOrderedList) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={toolbarButtonClass}
                onClick={() => editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)}
              >
                <ListX className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Remove list</TooltipContent>
          </Tooltip>
        )}
      </div>

      <Separator orientation="vertical" className="mx-2 h-6" />

      {/* Horizontal Rule */}
      <Tooltip>
        <TooltipTrigger asChild>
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
          >
            <Minus className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Insert divider</TooltipContent>
      </Tooltip>
    </div>
  )
}

function EnhancedPlaceholder({ text, focusMode }: { text: string; focusMode: boolean }) {
  return (
    <div className={cn(
      "pointer-events-none absolute text-muted-foreground/60",
      focusMode ? "left-12 top-12 text-lg" : "left-6 top-6 text-base"
    )}>
      {text}
    </div>
  )
}

function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ""

  try {
    // Handle DOI links
    if (trimmed.startsWith('doi:')) {
      return `https://doi.org/${trimmed.replace('doi:', '')}`
    }

    // Handle arXiv links
    if (trimmed.startsWith('arxiv:')) {
      return `https://arxiv.org/abs/${trimmed.replace('arxiv:', '')}`
    }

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
