type ExplorerPathProps = {
  path: string[]
}

function ExplorerPath({ path }: ExplorerPathProps) {
  const parent = path.slice(0, -1).join(' / ')

  return (
    <p className="explorer-path" title={path.join(' / ')}>
      {parent && (
        <>
          <span className="path-parent">{parent}</span>
          <span className="path-divider">/</span>
        </>
      )}
      <span className="path-current">{path.at(-1)}</span>
    </p>
  )
}

export default ExplorerPath
