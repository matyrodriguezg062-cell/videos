import "./index.css";
import { MyComposition } from "./Composition";
import { FechterComposition } from "./fechter/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <FechterComposition />
      <MyComposition />
    </>
  );
};
