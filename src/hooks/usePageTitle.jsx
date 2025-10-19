import { useEffect } from 'react'

function usePageTitle(title) {
  useEffect(() => {
    document.title = `School Management - ${title}`
  }, [title])
}

export default usePageTitle