// function List() {
//   const fruits = [
//     { id: 1, name: "apple", calories: 98 },
//     { id: 2, name: "orange", calories: 120 },
//     { id: 3, name: "banana", calories: 158 },
//     { id: 4, name: "coconut", calories: 98 },
//     { id: 5, name: "pineapple", calories: 64 },
//   ];

//   // fruits.sort((a, b) => a.name.localeCompare(b.name)); ALPHABETICAL
//   fruits.sort((a, b) => b.name.localeCompare(a.name));

//   const fruitItems = fruits.map((fruit) => (
//     <li key={fruit.id}>
//       {fruit.name}: &nbsp;{fruit.calories}
//     </li>
//   ));
//   return <ul>{fruitItems}</ul>;
// } THIS IS FOR A RIGID TYPE, THE ONE BELOW IS FOR A REUSABLE COMPONENT
function List({ category = "Category", items = [] }) {
  const fruitItems = items.map((item) => (
    <li key={item.id}>
      {item.name}: &nbsp;{item.calories}
    </li>
  ));
  return (
    <>
      <h2 className="text-3xl max-w-80 font-bold mb-2 text-center border-[3px] rounded-sm bg-[hsl(185_100%_50%)]">
        {category}
      </h2>
      <ul className="*:list-none text-center m-0">{fruitItems}</ul>
    </>
  );
}

export default List;
