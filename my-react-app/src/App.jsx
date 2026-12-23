// import Card from "./Card.jsx";
// import Button from "./Button.jsx";
import Student from "./Student.jsx";
import List from "./List.jsx";

// props = read-only properties that are shared components
//         a parent component can send data to a child component
//         <Component key=value/>
// propTypes = a mechanism that ensures that the passed value is of the correct datatype.
//          age: propTypes.number
// conditional rendering = allows you to control what gets rendered in your application based on certain conditions(show,hide or change components)

function App() {
  return (
    <>
      <List />
      <Student name="Sinmiloluwa" age={18} />
      {/* <Button /> */}
      {/* <Card /> */}
      {/* <Card /> */}
    </>
  );
}

export default App;
