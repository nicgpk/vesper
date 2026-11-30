type Point={x:number;y:number};
type Crop={x:number;y:number;width:number;height:number};
export const formats:readonly {id:string;name:string;ratio:number;display:string}[];
export function cropWindow(width:number,height:number,ratio:number,focus:Point):Crop;
export function cropObjectPosition(width:number,height:number,crop:Crop):Point;

