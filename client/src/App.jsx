import SessionProvider from "./SessionProvider";
import { BrowserRouter as Router } from "react-router-dom";
import MainRouter from "../MainRouter";

const App = () => {
  return (
    <Router>
      <SessionProvider><MainRouter /></SessionProvider>
    </Router>
  );
};

export default App;
