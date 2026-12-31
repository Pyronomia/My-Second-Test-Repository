// import Card from "./Card.jsx";
import Button from "./Button.jsx";
import Student from "./Student.jsx";
import List from "./List.jsx";
import MyComponent from "./MyComponent.jsx";
import Counter from "./Counter.jsx";
import ColorPicker from "./ColorPicker.jsx";
import MyComponent2 from "./MyComponent2.jsx";
import MyComponent3 from "./MyComponent3.jsx";
import MyComponent4 from "./MyComponent4.jsx";
import MyComponent5 from "./MyComponent5.jsx";
import ToDoList from "./ToDoList.jsx";
import DigitalClock from "./DigitalClock.jsx";

// props = read-only properties that are shared components
//         a parent component can send data to a child component
//         <Component key=value/>
// propTypes = a mechanism that ensures that the passed value is of the correct datatype.
//          age: propTypes.number
// conditional rendering = allows you to control what gets rendered in your application based on certain conditions(show,hide or change components)
// click event = an interaction when a user clicks on a specific element. We can respond to clicks by passing a callback to the Onclick event handler
// React hook = Special function that allows functional components to use React feautures without writing class components
// useState() = A React hoook that allows the creation of a stateful variable AND a setter function to update its value in the virtual DOM.[name, setName]
// onChange = event handler used primarily with form elememts ex. <input>, <textarea>, <select>, <radio>. Triggers a function evry time the value of the input changes
// updater function = A function passed as an argument to setState() usually ex. setYear(year +1). Allows for safe updates based on the previous state. Used with multiple state updates and asynchronous functions. Good practice to use updater functions
// useEffect() = React Hook that tells React DO SOME CODE WHEN (pick one): This component re-renders... This component mounts... The state of a value
// useEffect(function, [dependencies])
// 1. useEffect(() => {}) Runs after every re-render
// 2. useEffect(() => {}, []) Runs only on mount
// 3. useEffect(() => {}, [value]) Runs on mount + when value chnages
// USES
// 1 Event Listeners
// 2 DOM manipulation
// 3 Subscriptions (real-time updates)
// 4 Fetching Data from an API
// 5 Clean up when a component unmounts

function App() {
  const fruits = [
    { id: 1, name: "apple", calories: 98 },
    { id: 2, name: "orange", calories: 120 },
    { id: 3, name: "banana", calories: 158 },
    { id: 4, name: "coconut", calories: 98 },
    { id: 5, name: "pineapple", calories: 64 },
  ];
  const vegetables = [
    { id: 6, name: "carrot", calories: 98 },
    { id: 7, name: "celery", calories: 120 },
    { id: 8, name: "tomato", calories: 158 },
    { id: 9, name: "potato", calories: 98 },
    { id: 10, name: "spinnach", calories: 64 },
  ];

  return (
    <>
      <DigitalClock />
      {/* <ToDoList />  */}
      {/* ensure to change the color of the body to gray when this is enableda */}
      {/* <Counter /> */}
      {/* <MyComponent5 /> */}
      {/* <MyComponent4 /> */}
      {/* <MyComponent3 /> */}
      {/* <MyComponent2 /> */}
      {/* <MyComponent /> */}
      {/* <ColorPicker /> */}
      {/* {fruits.length > 0 && <List items={vegetables} category="Vegetables" />}{" "} */}
      {/* this is called
      shortcircuitng */}
      {/* {fruits.length > 0 && <List items={fruits} category="Fruits" />} */}
      {/* <Student name="Sinmiloluwa" age={18} /> */}
      {/* <Button /> */}
      {/* <Card /> */}
      {/* <Card /> */}
    </>
  );
}

export default App;
