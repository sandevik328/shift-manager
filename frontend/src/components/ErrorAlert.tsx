// Red box with one or more error messages. Shows nothing when the list is empty.

export default function ErrorAlert({ messages }: { messages: string[] }) {
  if (messages.length === 0) {
    return null
  }

  return (
    <div className="alert alert-danger py-2 mb-3" role="alert">
      {messages.length === 1 ? (
        messages[0]
      ) : (
        <ul className="mb-0 ps-3">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
