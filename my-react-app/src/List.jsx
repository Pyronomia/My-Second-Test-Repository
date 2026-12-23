function List() {
  const fruits = ["apple", "orange", "banana", "coconut", "pineapple"];

  const fruitItems = fruits.map((fruit) => <li>{fruit}</li>);
  return <ul>{fruitItems}</ul>;
}

export default List;
