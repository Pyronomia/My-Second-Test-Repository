function Student(props) {
  return (
    <div className="font-[Arial] text-[2em] p-5 border ">
      <p className="m-0">Name: {props.name}</p>
      <p className="m-0">Age: {props.age}</p>
      <p className="m-0">Student: {props.isStudent ? "Yes" : "No"}</p>
    </div>
  );
}

Student.defaultProps = {
  name: "Samuel",
  age: 17,
  isStudent: false,
};

export default Student;
