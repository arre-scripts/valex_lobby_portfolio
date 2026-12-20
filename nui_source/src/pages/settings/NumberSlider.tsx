import { Slider } from "@valex/ui";

interface NumberSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onChange: (value: number) => void;
}

export function NumberSlider({ unit = "", ...props }: NumberSliderProps) {
    return (
        <span className="number-slider">
            <Slider {...props} />
            <output className="v-num">{props.value}{unit}</output>
        </span>
    );
}
