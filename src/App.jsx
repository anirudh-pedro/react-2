import Nav from './components/Nav'
import Main from './components/Main'
import Cursor from './components/Cursor'
function App() {
  return (
    <>
      <Cursor />
      <div className="h-screen flex flex-col overflow-hidden">
        <Nav />
        <Main />
      </div>
    </>
  )
}

export default App
