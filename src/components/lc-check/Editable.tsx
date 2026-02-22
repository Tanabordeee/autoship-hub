import { Check, X, Edit } from 'lucide-react';
import { useState, useEffect } from 'react';

type EditableFieldProps = {
    label?: string;
    value: string | number;
    onChange: (val: string) => void;
    readOnly?: boolean;
    multiline?: boolean; // ถ้า true จะเป็น textarea
    rows?: number;       // จำนวนแถวสำหรับ textarea
    onFocusSearch?: (value: string) => void;
    onBlur?: (value: string) => void;
    checked?: boolean;
    /** เมื่อ parent ส่งค่าเปลี่ยน จะติ๊กถูกให้เฉพาะช่องที่ยังไม่เคยติ๊ก (ไม่เปลี่ยนช่องที่ user ติ๊กผิดไว้) */
    markAllCorrectTrigger?: number;
};

const EditableField = ({
    label,
    value,
    onChange,
    readOnly = false,
    multiline = false,
    rows = 3,
    onFocusSearch,
    onBlur,
    checked = true,
    markAllCorrectTrigger,
}: EditableFieldProps) => {
    const [verified, setVerified] = useState<'correct' | 'incorrect' | null>(null);
    const [editing, setEditing] = useState(false);

    useEffect(() => {
        if (markAllCorrectTrigger != null && markAllCorrectTrigger > 0 && verified === null) {
            setVerified('correct');
        }
    }, [markAllCorrectTrigger, verified]);

    const getBgClass = () => {
        if (editing) return 'bg-white text-black';
        if (verified === 'correct') return 'border-green-500 bg-green-50 text-black';
        if (verified === 'incorrect') return 'border-red-500 bg-red-50 text-black';
        return 'border-gray-500 bg-gray-200 text-gray-600';
    };

    return (
        <div className="space-y-2 flex flex-col">
            <label className="flex items-center gap-2">
                <span>{label}</span>
                {verified === 'correct' && checked && <Check className="w-4 h-4 text-green-500" />}
                {verified === 'incorrect' && checked && <X className="w-4 h-4 text-red-500" />}
            </label>

            <div className="flex gap-2 items-start flex-1">
                {editing || readOnly ? (
                    multiline ? (
                        <textarea
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            disabled={readOnly}
                            rows={rows}
                            className={`flex-1 border rounded px-2 py-1 ${getBgClass()} resize-none`}
                            onFocus={() => onFocusSearch?.(value.toString())}
                            onBlur={(e) => onBlur?.(e.target.value)}
                        />
                    ) : (
                        <input
                            type="text"
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            disabled={readOnly}
                            className={`flex-1 border rounded px-2 py-1 ${getBgClass()}`}
                            onFocus={() => onFocusSearch?.(value.toString())}
                            onBlur={(e) => onBlur?.(e.target.value)}
                        />
                    )
                ) : (
                    <span
                        className={`flex-1 border rounded px-2 py-1 cursor-not-allowed ${getBgClass()} ${multiline ? 'whitespace-pre-wrap' : ''
                            }`}
                    >
                        {value || "\u00A0"}
                    </span>
                )}

                {!readOnly && (
                    <>
                        <button
                            type="button"
                            onClick={() => setEditing(!editing)}
                            className="p-1 border rounded hover:bg-gray-100"
                        >
                            <Edit className={`w-4 h-4 ${editing ? 'text-blue-500' : 'text-gray-400'}`} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setVerified('correct')}
                            className="p-1 border rounded hover:bg-green-100"
                        >
                            <Check className="w-4 h-4 text-green-500" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setVerified('incorrect')}
                            className="p-1 border rounded hover:bg-red-100"
                        >
                            <X className="w-4 h-4 text-red-500" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default EditableField;