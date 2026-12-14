import { useUI } from '../context/UIContext'

export function Toast() {
  const { toastMsg, toastOn } = useUI()
  return <div className={'toast' + (toastOn ? ' on' : '')} role="status">{toastMsg}</div>
}
