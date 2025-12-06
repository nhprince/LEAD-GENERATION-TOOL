// Inspired by react-hot-toast library
import * as React from "react"

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactElement
}

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

type ToasterProps = React.ComponentProps<typeof Toaster>

type ToastProps = React.ComponentProps<typeof Toast>

interface ToastProviderProps {
  children: React.ReactNode
}

type ToastActionElement = React.ReactElement<typeof ToastAction>

const ToastContext = React.createContext<{
  toast: (props: Omit<ToasterToast, "id">) => {
    id: string
    dismiss: () => void
    update: (props: ToasterToast) => void
  }
  dismiss: (toastId?: string) => void
  toasts: ToasterToast[]
} | undefined>(undefined)

function useToast() {
  const context = React.useContext(ToastContext)

  if (context === undefined) {
    throw new Error("useToast must be used within a Toaster")
  }

  return context
}

const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = React.useState<ToasterToast[]>([])

  const toast = React.useCallback(
    ({ ...props }: Omit<ToasterToast, "id">) => {
      const id = Math.random().toString(36).substr(2, 9)

      const update = (props: ToasterToast) => {
        setToasts((prev) =>
          prev.map((t) => (t.id === props.id ? { ...t, ...props } : t))
        )
      }

      const dismiss = () => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }

      setToasts((prev) => [
        {
          ...props,
          id,
        },
        ...prev,
      ])

      return {
        id: id,
        dismiss,
        update,
      }
    },
    [toasts]
  )

  const dismiss = React.useCallback(
    (toastId?: string) => {
      if (toastId) {
        setToasts((prev) => prev.filter((t) => t.id !== toastId))
        return
      }
      setToasts([])
    },
    [toasts]
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (toasts.length > TOAST_LIMIT) {
        dismiss()
      }
    }, TOAST_REMOVE_DELAY)

    return () => {
      clearTimeout(timer)
    }
  }, [toasts])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
    </ToastContext.Provider>
  )
}

const Toaster = React.forwardRef<
  HTMLOListElement,
  React.HTMLAttributes<HTMLOListElement>
>(({ ...props }, ref) => {
  const { toasts } = useToast()

  return (
    <ol ref={ref} {...props}>
      {toasts.map(function ({ id, ...props }) {
        return <Toast key={id} {...props} />
      })}
    </ol>
  )
})
Toaster.displayName = "Toaster"

const Toast = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement>
>(({ ...props }, ref) => {
  return <li ref={ref} {...props} />
})
Toast.displayName = "Toast"

const ToastAction = React.forwardRef<
  HTMLButtonElement,
  React.HTMLAttributes<HTMLButtonElement>
>(({ ...props }, ref) => {
  return <button ref={ref} {...props} />
})
ToastAction.displayName = "ToastAction"

export {
  useToast,
  ToastProvider,
  Toaster,
  Toast,
  ToastAction,
  type ToastProps,
  type ToasterProps,
  type ToastActionElement,
}
