import type { StarFill } from "../../util/starUtil";
import { StarIcon } from "./icons";

type SingleStarProps = {
  fill: StarFill;
  size?: string;
};

const SingleStar = ({ fill, size = "text-[17px]" }: SingleStarProps) => {
  const base = `inline-block leading-none ${size}`;
  if (fill === "full") {
    return <StarIcon className={`${base} h-[1em] w-[1em] text-star`} />;
  }
  if (fill === "half") {
    return (
      <span className={`${base} relative h-[1em] w-[1em]`}>
        <StarIcon className="absolute inset-0 h-full w-full text-gray-300" />
        <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
          <StarIcon className="h-[1em] w-[1em] text-star" />
        </span>
      </span>
    );
  }
  return <StarIcon className={`${base} h-[1em] w-[1em] text-gray-300`} />;
};

export default SingleStar;
