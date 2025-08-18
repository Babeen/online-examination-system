# Exam Security Features

This document describes the comprehensive security features implemented to prevent cheating during online examinations.

## Features Implemented

### 🔒 **Tab Switching Detection**
- **What it does**: Monitors when students switch away from the exam tab
- **Detection method**: Uses `document.visibilitychange` event
- **User feedback**: Immediate alert warning with violation count
- **Logging**: Records timestamp and cumulative count

### 📱 **Window Resizing Prevention**
- **What it does**: Detects attempts to resize the browser window
- **Detection method**: Monitors `window.resize` events with threshold tolerance
- **Threshold**: 50px tolerance for browser zoom/OS scaling
- **User feedback**: Alert warning about window resizing
- **Logging**: Records original vs new window dimensions

### 👁️ **Focus Loss Detection**
- **What it does**: Tracks when the exam window loses focus
- **Detection method**: Uses `window.blur` and `window.focus` events
- **User feedback**: Warning about losing focus
- **Logging**: Timestamps each focus loss event

### 🖱️ **Right-Click Prevention**
- **What it does**: Disables context menu (right-click)
- **Detection method**: Prevents `contextmenu` events
- **User feedback**: Alert about right-click attempts
- **Logging**: Records target element and attempt count

### ⌨️ **Keyboard Shortcuts Prevention**
- **What it does**: Blocks copy/paste and developer tools shortcuts
- **Blocked shortcuts**: 
  - `Ctrl+C` (Copy)
  - `Ctrl+V` (Paste)
  - `Ctrl+X` (Cut)
  - `Ctrl+A` (Select All)
  - `Ctrl+S` (Save)
  - `Ctrl+P` (Print)
  - `Ctrl+F` (Find)
  - `Ctrl+H` (History)
  - `Ctrl+R` (Refresh)
  - `Ctrl+U` (View Source)
  - `Ctrl+I` (Developer Tools)
  - `Ctrl+J` (Downloads)
  - `F11` (Fullscreen Toggle)
  - `F12` (Developer Tools)
- **User feedback**: Specific alert for each blocked action
- **Logging**: Records shortcut attempted and count

### 🖥️ **Fullscreen Enforcement**
- **What it does**: Encourages/enforces fullscreen mode during exam
- **Detection method**: Monitors fullscreen state changes
- **User experience**: 
  - Initial prompt to enter fullscreen before exam starts
  - Continuous monitoring with exit alerts
  - Visual indicator in security status bar
- **Logging**: Records fullscreen exits

### 🚨 **Security Violation Management**
- **Violation tracking**: Comprehensive logging of all security events
- **Auto-submission**: Configurable threshold (default: 10 violations) triggers automatic exam submission
- **Real-time feedback**: Immediate alerts for each violation type
- **Violation cooldown**: 1-second cooldown prevents rapid-fire alerts

## Technical Implementation

### Core Hook: `useExamSecurity`
```javascript
const security = useExamSecurity({
  isExamActive: boolean,
  onSecurityViolation: (violation) => void
});
```

**Returns:**
- `violations`: Array of all security violations
- `isFullscreen`: Current fullscreen state
- `tabSwitches`: Count of tab switches
- `resizeAttempts`: Count of resize attempts
- `isTabVisible`: Current tab visibility
- `focusLost`: Count of focus loss events
- `rightClickAttempts`: Count of right-click attempts  
- `copyAttempts`: Count of keyboard shortcut attempts
- `enterFullscreen()`: Function to enter fullscreen
- `exitFullscreen()`: Function to exit fullscreen
- `getSecuritySummary()`: Get complete security report

### Security Warning Component: `ExamSecurityWarning`
- **Real-time status display**: Shows current security state
- **Visual indicators**: Green/amber/red status based on violations
- **Detailed reporting**: Expandable view with violation breakdown
- **Quick actions**: One-click fullscreen entry
- **Responsive design**: Works on desktop and mobile

### Exam Flow Integration
1. **Pre-exam Setup**: Security acknowledgment screen with rules
2. **Fullscreen Prompt**: Mandatory fullscreen entry before exam starts  
3. **Continuous Monitoring**: Real-time security tracking during exam
4. **Violation Alerts**: Immediate feedback for security breaches
5. **Auto-submission**: Automatic exam submission on excessive violations
6. **Security Data Submission**: All violations included in exam submission

## User Experience Flow

### 1. Pre-Exam Security Setup
```
┌─────────────────────────────────────┐
│          🛡️ Secure Exam Environment  │
├─────────────────────────────────────┤
│  Before starting your exam:         │
│  • Fullscreen mode required         │
│  • Tab switching monitored          │  
│  • Window resizing detected         │
│  • Copy/paste disabled              │
│  • Multiple violations = auto-submit │
├─────────────────────────────────────┤
│  [Cancel]  [🛡️ Start Secure Exam]    │
└─────────────────────────────────────┘
```

### 2. During Exam - Security Status Bar
```
┌──────────────────────────────────────────────────────────┐
│ 🛡️ Exam environment secure (0 violations) 🖥️ Fullscreen 👁️ Focused │
└──────────────────────────────────────────────────────────┘
```

### 3. Security Violation Alert
```
┌─────────────────────────────────────┐
│  ⚠️ Security Warning                │
├─────────────────────────────────────┤
│  Tab switching detected!            │
│  This violation has been recorded.  │
│  [OK]                              │
└─────────────────────────────────────┘
```

### 4. Auto-Submission Warning
```
┌─────────────────────────────────────┐
│  🚨 Critical Security Alert         │
├─────────────────────────────────────┤
│  Too many violations detected!      │
│  Exam will be auto-submitted.       │
│  [OK]                              │
└─────────────────────────────────────┘
```

## Configuration Options

### Violation Thresholds
- **Auto-submission threshold**: 10 violations (configurable)
- **Window resize tolerance**: 50px (configurable)
- **Alert cooldown**: 1000ms (configurable)

### Customization Points
- Violation messages can be customized
- Threshold values can be adjusted
- Alert styles can be themed
- Security rules can be added/removed

## Browser Compatibility

### Fullscreen API Support
- ✅ Chrome/Edge: `requestFullscreen()`
- ✅ Safari: `webkitRequestFullscreen()`  
- ✅ Firefox: `mozRequestFullScreen()`
- ✅ IE/Legacy Edge: `msRequestFullscreen()`

### Event Support
- ✅ Visibility API: All modern browsers
- ✅ Focus/Blur events: Universal support
- ✅ Keyboard events: Universal support
- ✅ Context menu prevention: Universal support

## Security Data Structure

### Violation Object
```javascript
{
  type: 'TAB_SWITCH' | 'WINDOW_RESIZE' | 'FOCUS_LOST' | 'RIGHT_CLICK' | 'COPY_ATTEMPT' | 'FULLSCREEN_EXIT',
  details: {
    message: string,
    timestamp: string,
    count: number,
    // Type-specific additional data
  },
  timestamp: string,
  count: number
}
```

### Security Summary
```javascript
{
  totalViolations: number,
  tabSwitches: number,
  resizeAttempts: number,
  focusLost: number,
  rightClickAttempts: number,
  copyAttempts: number,
  isFullscreen: boolean,
  isTabVisible: boolean,
  violations: Array<Violation> // Last 10 violations
}
```

## Backend Integration

The security data is automatically included in exam submissions:

```javascript
{
  examId: string,
  answers: object,
  startTime: string,
  endTime: string,
  securityData: {
    violations: Array<Violation>,
    summary: SecuritySummary,
    totalViolations: number
  }
}
```

## Testing the Security Features

1. **Tab Switching**: Switch to another browser tab during exam
2. **Window Resizing**: Try to resize the browser window  
3. **Right-Click**: Attempt to right-click anywhere on the page
4. **Copy Shortcuts**: Try Ctrl+C, Ctrl+V, etc.
5. **Developer Tools**: Try F12, Ctrl+Shift+I
6. **Fullscreen Exit**: Press Esc to exit fullscreen mode

## Future Enhancements

- 📷 **Camera monitoring** (requires user permission)
- 🎤 **Audio monitoring** (requires user permission)  
- 📱 **Mobile device detection**
- 🌐 **Network monitoring**
- 🖥️ **Screen sharing detection**
- ⏱️ **Idle time detection**
- 📊 **Advanced analytics dashboard**

## Privacy Considerations

- All monitoring is transparent to users
- Security rules are clearly communicated before exam starts
- No personal data is captured beyond security events
- Monitoring only occurs during active exam sessions
- Users can opt out by not taking the exam

---

**Note**: These security features provide a deterrent against casual cheating attempts but cannot prevent all forms of academic dishonesty. They should be used as part of a comprehensive exam integrity strategy.
