import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function SolidDashboardIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" />
      <rect x="13" y="10" width="8" height="11" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
    </svg>
  )
}

export function SolidClipboardIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M9 2a2 2 0 0 0-2 2h10a2 2 0 0 0-2-2H9Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 5a2 2 0 0 1 2-2h1v1a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3h1a2 2 0 0 1 2 2v14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5Zm4 6a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2H9Zm0 4a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2H9Z"
      />
    </svg>
  )
}

export function SolidMegaphoneIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M19.5 3.25a1 1 0 0 0-1.45-.89L9.8 6.5H5.5A2.5 2.5 0 0 0 3 9v4a2.5 2.5 0 0 0 2.5 2.5h.6l1.36 4.78a1.25 1.25 0 0 0 1.2.91h1.59a1 1 0 0 0 .96-1.28L10 15.6l8.05 4.04a1 1 0 0 0 1.45-.9V3.25Z" />
    </svg>
  )
}

export function SolidPrinterIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M6 3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3H6V3Z" />
      <path d="M5 8a3 3 0 0 0-3 3v5a2 2 0 0 0 2 2h2v-4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v4h2a2 2 0 0 0 2-2v-5a3 3 0 0 0-3-3H5Zm12 3a1 1 0 1 1 2 0 1 1 0 0 1-2 0Z" />
      <path d="M8 15v6a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-6H8Z" />
    </svg>
  )
}

export function SolidDownloadIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 3a1 1 0 0 1 1 1v8.59l2.3-2.3a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.42L11 12.59V4a1 1 0 0 1 1-1Z" />
      <path d="M4 17a1 1 0 0 1 1 1v1h14v-1a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

export function SolidSearchIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5 3a7.5 7.5 0 1 0 4.67 13.36l4.23 4.24a1 1 0 0 0 1.42-1.42l-4.24-4.23A7.5 7.5 0 0 0 10.5 3Zm-5 7.5a5 5 0 1 1 10 0 5 5 0 0 1-10 0Z"
      />
    </svg>
  )
}

export function SolidShieldIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25a1 1 0 0 1 .41.09l7.5 3.33a1 1 0 0 1 .59.91v5.17c0 5.02-3.28 8.79-8.18 10.17a1 1 0 0 1-.64 0C6.78 20.54 3.5 16.77 3.5 11.75V6.58a1 1 0 0 1 .59-.91l7.5-3.33a1 1 0 0 1 .41-.09Zm3.72 7.53a1 1 0 0 0-1.44-1.39L11 11.8l-1.28-1.28a1 1 0 0 0-1.44 1.39l2 2.04a1 1 0 0 0 1.44 0l4-4.17Z"
      />
    </svg>
  )
}

export function SolidAlertIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.29 3.86a2 2 0 0 1 3.42 0l7.72 13.06A2 2 0 0 1 19.72 20H4.28a2 2 0 0 1-1.71-3.08l7.72-13.06ZM12 8.5a1 1 0 0 0-1 1v4a1 1 0 1 0 2 0v-4a1 1 0 0 0-1-1Zm0 8.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
      />
    </svg>
  )
}

export function SolidCheckCircleIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm4.7 8.2a1 1 0 0 0-1.4-1.42l-4.3 4.28-1.8-1.8a1 1 0 1 0-1.4 1.42l2.5 2.5a1 1 0 0 0 1.4 0l5-4.98Z"
      />
    </svg>
  )
}

export function SolidXCircleIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm3.7 7.7a1 1 0 0 0-1.4-1.4L12 10.59 9.7 8.3a1 1 0 0 0-1.4 1.4L10.59 12 8.3 14.3a1 1 0 1 0 1.4 1.4L12 13.41l2.3 2.29a1 1 0 0 0 1.4-1.4L13.41 12l2.29-2.3Z"
      />
    </svg>
  )
}

export function SolidClockIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm1 5a1 1 0 1 0-2 0v5c0 .27.11.52.29.71l3 3a1 1 0 0 0 1.42-1.42L13 11.59V7Z"
      />
    </svg>
  )
}

export function SolidSendIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M2.3 3.22a1 1 0 0 1 1.1-.22l18 8a1 1 0 0 1 0 1.83l-18 8a1 1 0 0 1-1.36-1.21L4.6 13H12a1 1 0 1 0 0-2H4.6L2.04 4.38a1 1 0 0 1 .26-1.16Z" />
    </svg>
  )
}

export function SolidArrowRightIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M13.29 5.29a1 1 0 0 1 1.42 0l6 6a1 1 0 0 1 0 1.42l-6 6a1 1 0 1 1-1.42-1.42L17.59 13H4a1 1 0 1 1 0-2h13.59l-4.3-4.29a1 1 0 0 1 0-1.42Z" />
    </svg>
  )
}

export function SolidThumbsUpIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M7 10v10H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h3Zm2 10h8.18a2.5 2.5 0 0 0 2.43-1.9l1.3-5.2A2.5 2.5 0 0 0 18.48 10H14V6.25A2.25 2.25 0 0 0 11.75 4c-.46 0-.89.26-1.1.68L9 8.5V20Z" />
    </svg>
  )
}

export function SolidCopyIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M8 3a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-1v-2h1a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v1H8V3Z" />
      <rect x="3" y="6" width="13" height="16" rx="3" />
    </svg>
  )
}

export function SolidUserIncognitoIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4 19.5A5.5 5.5 0 0 1 9.5 14h5a5.5 5.5 0 0 1 5.5 5.5v.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-.5Z" />
    </svg>
  )
}

export function SolidUserCheckIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M10 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2 19.5A5.5 5.5 0 0 1 7.5 14h5a5.5 5.5 0 0 1 5.5 5.5v.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-.5Zm19.7-9.8a1 1 0 0 0-1.4-1.4l-2.3 2.29-.8-.8a1 1 0 0 0-1.4 1.42l1.5 1.5a1 1 0 0 0 1.4 0l3-3Z" />
    </svg>
  )
}

export function SolidBarChartIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <rect x="3" y="12" width="4.5" height="9" rx="1.5" />
      <rect x="9.75" y="6" width="4.5" height="15" rx="1.5" />
      <rect x="16.5" y="3" width="4.5" height="18" rx="1.5" />
    </svg>
  )
}

export function SolidBookIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M4 4a2 2 0 0 1 2-2h5v19H6a2 2 0 0 1-2-2V4Zm9-2h5a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-5V2Z" />
    </svg>
  )
}

export function SolidLockIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1Zm2-3a3 3 0 0 1 6 0v3H9V7Zm3 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"
      />
    </svg>
  )
}

export function SolidExternalIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M14 3a1 1 0 1 0 0 2h3.59l-6.3 6.29a1 1 0 1 0 1.42 1.42L19 6.41V10a1 1 0 1 0 2 0V4a1 1 0 0 0-1-1h-6Z" />
      <path d="M5 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 1 0-2 0v5H5V7h5a1 1 0 1 0 0-2H5Z" />
    </svg>
  )
}

export function SolidLogoutIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7a1 1 0 1 0 0-2H5V5h7a1 1 0 1 0 0-2H5Z" />
      <path d="M15.29 7.29a1 1 0 0 1 1.42 0l4 4a1 1 0 0 1 0 1.42l-4 4a1 1 0 1 1-1.42-1.42L17.59 13H10a1 1 0 1 1 0-2h7.59l-2.3-2.29a1 1 0 0 1 0-1.42Z" />
    </svg>
  )
}

export function SolidPlusIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 4a1.25 1.25 0 0 1 1.25 1.25v5.5h5.5a1.25 1.25 0 1 1 0 2.5h-5.5v5.5a1.25 1.25 0 1 1-2.5 0v-5.5h-5.5a1.25 1.25 0 1 1 0-2.5h5.5v-5.5A1.25 1.25 0 0 1 12 4Z" />
    </svg>
  )
}

export function SolidMenuIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <rect x="3" y="5" width="18" height="2.5" rx="1.25" />
      <rect x="3" y="10.75" width="18" height="2.5" rx="1.25" />
      <rect x="3" y="16.5" width="18" height="2.5" rx="1.25" />
    </svg>
  )
}

export function SolidCloseIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M6.22 6.22a1.25 1.25 0 0 1 1.77 0L12 10.23l4.01-4.01a1.25 1.25 0 1 1 1.77 1.77L13.77 12l4.01 4.01a1.25 1.25 0 0 1-1.77 1.77L12 13.77l-4.01 4.01a1.25 1.25 0 0 1-1.77-1.77L10.23 12 6.22 7.99a1.25 1.25 0 0 1 0-1.77Z" />
    </svg>
  )
}

export function SolidResetIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 4a8 8 0 1 0 7.75 10 1.25 1.25 0 1 0-2.42-.62A5.5 5.5 0 1 1 12 6.5c1.58 0 3 .67 4 1.74L13.5 10.5H20V4l-2.22 2.22A7.96 7.96 0 0 0 12 4Z" />
    </svg>
  )
}

export function SolidTicketIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M4 5a2 2 0 0 0-2 2v2.5a2.5 2.5 0 0 1 0 5V17a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2.5a2.5 2.5 0 0 1 0-5V7a2 2 0 0 0-2-2H4Zm5 4.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 9 9.25Zm0 5.5a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z" />
    </svg>
  )
}
