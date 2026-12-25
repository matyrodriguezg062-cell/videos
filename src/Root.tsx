import "./index.css";
import { MyComposition } from "./Composition";
import { CorralitoComp } from "./corralito/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <CorralitoComp />
    </>
  );
};
