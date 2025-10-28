"use client"

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useToast } from "@/hooks/use-toast"

export function Toaster() {
  const { toasts } = useToast()

  // Helper function to safely extract string content
  const getStringContent = (content: any, fallback: string = ''): string => {
    if (!content) return fallback
    if (typeof content === 'string') return content
    if (typeof content === 'object') {
      // Try to extract common properties
      return content.title || content.description || content.message || content.text || String(content) || fallback
    }
    return String(content) || fallback
  }

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        const titleText = getStringContent(title)
        const descriptionText = getStringContent(description)
        
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {titleText && <ToastTitle>{titleText}</ToastTitle>}
              {descriptionText && (
                <ToastDescription>
                  {descriptionText}
                </ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}