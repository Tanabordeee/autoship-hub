import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { LCDocument } from '@/types';
import api from '@/lib/axios';
import { useState, useEffect } from 'react';
import EditableField from './Editable';
// Mock Data for Comparison - Moved from LCCheck
interface LCFormProps {
    data: LCDocument;
    onUpdate: (data: LCDocument) => void;
    readOnly?: boolean;
    onFieldBlur?: (field: keyof LCDocument, value: any) => void;
    pi?: string[];
    onFieldSearch?: (value: string) => void;
    markAllCorrectTrigger?: number;
}

const STANDARD_46A_DOCS = [
    { doc_type: 'INVOICE', item_no: 1 },
    { doc_type: 'BILL_OF_LADING', item_no: 2 },
    { doc_type: 'INSURANCE', item_no: 3 },
    { doc_type: 'CERTIFICATE_OF_REGISTRATION', item_no: 4 },
    { doc_type: 'TRANSLATION', item_no: 5 },
    { doc_type: 'INSPECTION_CERTIFICATE', item_no: 6 },
    { doc_type: 'BENEFICIARY_CERTIFICATE', item_no: 7 },
];

export function LCForm({ data, onUpdate, readOnly = false, pi, onFieldSearch, onFieldBlur, markAllCorrectTrigger }: LCFormProps) {
    const [piData, setPiData] = useState<any[]>([]);
    const handleFocus = (_field: keyof LCDocument, value: string) => {
        onFieldSearch?.(value);
    };
    const extractDate6 = (val?: string) => {
        if (!val) return '';
        const digits = val.replace(/\D/g, ''); // เอาเฉพาะตัวเลข
        return digits.slice(0, 6); // เอา 6 ตัวแรก
    };
    const parseLCDate = (val?: string) => {
        if (!val || val.length < 6) return null;

        const year = 2000 + parseInt(val.slice(0, 2));
        const month = parseInt(val.slice(2, 4)) - 1;
        const day = parseInt(val.slice(4, 6));

        return new Date(year, month, day);
    };

    const monthDiff = (d1: Date, d2: Date) => {
        return (d2.getFullYear() - d1.getFullYear()) * 12 +
            (d2.getMonth() - d1.getMonth());
    };
    useEffect(() => {
        if (!pi || pi.length === 0) return;

        Promise.all(
            pi.map(id => api.get(`/proforma_invoices/id/${id}`))
        )
            .then(responses => {
                const allPiData = responses.map(res => res.data);
                setPiData(allPiData);
            })
            .catch(err => {
                console.error('Error fetching PI data:', err);
            });
    }, [pi]);
    const handleBlur = (field: keyof LCDocument, value: any) => {
        if (readOnly) return;
        onFieldBlur?.(field, value);
    };
    const buildExpected45A = () => {
        if (!piData || piData.length === 0) return [];

        const results: string[] = [];

        piData.forEach(pi => {
            if (!pi.items) return;

            const products = pi.items.filter((i: any) => i.item_type === 'PRODUCT');

            products.forEach((product: any, index: number) => {
                const children = pi.items.filter(
                    (i: any) => i.parent_items === product.id
                );

                const year = children.find((c: any) => c.item_type === 'YEAR')?.description;
                const chassis = children.find((c: any) => c.item_type === 'CHASSIS')?.description;
                const hs = children.find((c: any) => c.item_type === 'HS_CODE')?.description;

                let line = `${index + 1}) ONE UNIT OF ${product.description}`;

                if (year) line += ` YEAR : ${year}`;
                if (chassis) line += ` CHASSIS NO : ${chassis}`;
                if (hs) line += ` H.S. CODE: ${hs}`;

                results.push(line);
            });
        });

        return results;
    };
    const normalize = (str: string) =>
        str
            .toLowerCase()
            .trim()
            .replace(/[.,/]/g, '')   // ลบ comma, dot, slash
            .replace(/\s+/g, ' ');  // ปรับ space ให้เป็น space เดียว

    const checkMatch = (value: string | undefined, expected: string[], description = false) => {
        if (!value) return false;

        const v = normalize(value);

        return expected.some(exp => {
            if (!exp) return false;
            const e = normalize(exp);

            if (description) {
                return e.includes(v) || v.includes(e);
            }

            // สำหรับ field ปกติ ให้ match ถ้า substring อย่างน้อยครึ่งหนึ่งตรงกัน
            const vWords = v.split(' ');
            const eWords = e.split(' ');
            const matches = vWords.filter(word => eWords.includes(word));
            return matches.length >= Math.ceil(Math.min(vWords.length, eWords.length) / 2);
        });
    };
    const isApplicantMatched = piData.length > 0 && checkMatch(data.applicant_50, piData.map(p => p.consignee_name));
    const expected45A = buildExpected45A();
    const is45AMatched = (value?: string) =>
        checkMatch(value, expected45A, true);
    // Use partial to allow updating single fields
    const handleChange = (field: keyof LCDocument, value: any) => {
        console.log('change', field, value);
        if (readOnly) return;
        onUpdate({ ...data, [field]: value });
    };
    const date31C = parseLCDate(extractDate6(data.date_of_issue_31c));
    const date44C = parseLCDate(extractDate6(data.latest_date_of_shipment_44c));
    const date31D = parseLCDate(extractDate6(data.date_and_place_of_expiry_31d));

    let error44C = '';
    let error31D = '';

    if (date31C && date44C) {
        const diff = monthDiff(date31C, date44C);

        if (diff < 1) {
            error44C = '44C ต้องห่างจาก 31C อย่างน้อย 1 เดือน';
        }
    }

    if (date31C && date31D) {
        const diff = monthDiff(date31C, date31D);

        if (diff < 2) {
            error31D = '31D ต้องมากกว่า 31C อย่างน้อย 2 เดือน';
        }
    }
    return (
        <div className="grid gap-4 border p-4 rounded-lg bg-card w-full max-h-[90vh] overflow-y-auto">
            <h3 className="font-semibold text-lg">Extracted Information</h3>
            <div className="flex flex-col gap-4">
                <div className="space-y-2">
                    <EditableField
                        label="Sequence of Total (27)"
                        value={data.sequence_of_total_27 || ''}
                        onChange={(value) => handleChange('sequence_of_total_27', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('sequence_of_total_27', val)}
                        onBlur={(value) => handleBlur('sequence_of_total_27', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Form of Documentary Credit (40A)"
                        value={data.form_of_documentary_credit_40a || ''}
                        onChange={(value) => handleChange('form_of_documentary_credit_40a', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('form_of_documentary_credit_40a', val)}
                        onBlur={(value) => handleBlur('form_of_documentary_credit_40a', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Credit Number (20)"
                        value={data.docmentary_credit_number_20}
                        onChange={(value) => handleChange('docmentary_credit_number_20', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('docmentary_credit_number_20', val)}
                        onBlur={(value) => handleBlur('docmentary_credit_number_20', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Date of Issue (31C)"
                        value={extractDate6(data.date_of_issue_31c)}
                        onChange={(value) => handleChange('date_of_issue_31c', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('date_of_issue_31c', val)}
                        onBlur={(value) => handleBlur('date_of_issue_31c', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Applicable Rules (40E)"
                        value={data.applicable_rules_40e || ''}
                        onChange={(value) => handleChange('applicable_rules_40e', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('applicable_rules_40e', val)}
                        onBlur={(value) => handleBlur('applicable_rules_40e', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Date/Place Expiry (31D)"
                        value={extractDate6(data.date_and_place_of_expiry_31d)}
                        onChange={(value) => handleChange('date_and_place_of_expiry_31d', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('date_and_place_of_expiry_31d', val)}
                        onBlur={(value) => handleBlur('date_and_place_of_expiry_31d', value)}
                    />
                    {error31D && <span className="text-red-500 text-xs">{error31D}</span>}
                </div>
                <div className="space-y-2">
                    <label htmlFor="applicant_50" className="flex items-center gap-2">
                        <span>Applicant (50)</span>
                    </label>
                    <EditableField
                        value={data.applicant_50}
                        onChange={(value) => handleChange('applicant_50', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('applicant_50', val)}
                        onBlur={(value) => handleBlur('applicant_50', value)}
                        checked={false}
                    />
                    {!isApplicantMatched && (
                        <span className="text-xs text-red-500">From PI Consignee: {piData.map(p => p.consignee_name).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="beneficiary_59" className="flex items-center gap-2">
                        <span>Beneficiary (59)</span>
                    </label>
                    <EditableField
                        value={data.beneficiary_59}
                        onChange={(value) => handleChange('beneficiary_59', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('beneficiary_59', val)}
                        onBlur={(value) => handleBlur('beneficiary_59', value)}
                        checked={false}
                    />
                    {!checkMatch(data.beneficiary_59, piData.map(p => p.shipper)) && (
                        <span className="text-xs text-red-500">From PI Shipper: {piData.map(p => p.shipper).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Currency (32B)"
                        value={data.currency_code_32b}
                        onChange={(value) => handleChange('currency_code_32b', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('currency_code_32b', val)}
                        onBlur={(value) => handleBlur('currency_code_32b', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Available With (41D)"
                        value={data.available_with_41d || ''}
                        onChange={(value) => handleChange('available_with_41d', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('available_with_41d', val)}
                        onBlur={(value) => handleBlur('available_with_41d', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Partial Shipments (43P)"
                        value={data.partial_shipments_43p || ''}
                        onChange={(value) => handleChange('partial_shipments_43p', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('partial_shipments_43p', val)}
                        onBlur={(value) => handleBlur('partial_shipments_43p', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Transhipment (43T)"
                        value={data.transhipment_43t || ''}
                        onChange={(value) => handleChange('transhipment_43t', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('transhipment_43t', val)}
                        onBlur={(value) => handleBlur('transhipment_43t', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Port of Loading (44E)"
                        value={data.port_of_loading_of_departure_44e}
                        onChange={(value) => handleChange('port_of_loading_of_departure_44e', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('port_of_loading_of_departure_44e', val)}
                        onBlur={(value) => handleBlur('port_of_loading_of_departure_44e', value)}
                        checked={false}
                    />
                    {!checkMatch(data.port_of_loading_of_departure_44e, piData.map(p => p.port_of_loading)) && (
                        <span className="text-xs text-red-500">From PI: {piData.map(p => p.port_of_loading).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Port of Discharge (44F)"
                        value={data.port_of_discharge_44f}
                        onChange={(value) => handleChange('port_of_discharge_44f', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('port_of_discharge_44f', val)}
                        onBlur={(value) => handleBlur('port_of_discharge_44f', value)}
                    />
                    {!checkMatch(data.port_of_discharge_44f, piData.map(p => p.port_of_discharge)) && (
                        <span className="text-xs text-red-500">From PI: {piData.map(p => p.port_of_discharge).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Latest Date of Shipment (44C)"
                        value={extractDate6(data.latest_date_of_shipment_44c)}
                        onChange={(value) => handleChange('latest_date_of_shipment_44c', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('latest_date_of_shipment_44c', val)}
                        onBlur={(value) => handleBlur('latest_date_of_shipment_44c', value)}
                    />
                    {error44C && <span className="text-red-500 text-xs">{error44C}</span>}
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Sender Reference (20)"
                        value={data.sender_reference_20 || ''}
                        onChange={(value) => handleChange('sender_reference_20', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('sender_reference_20', val)}
                        onBlur={(value) => handleBlur('sender_reference_20', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Receiver Reference (21)"
                        value={data.receiver_reference_21 || ''}
                        onChange={(value) => handleChange('receiver_reference_21', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('receiver_reference_21', val)}
                        onBlur={(value) => handleBlur('receiver_reference_21', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Issuing Bank Ref (23)"
                        value={data.issuing_bank_reference_23 || ''}
                        onChange={(value) => handleChange('issuing_bank_reference_23', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('issuing_bank_reference_23', val)}
                        onBlur={(value) => handleBlur('issuing_bank_reference_23', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Issuing Bank (52A)"
                        value={data.issuing_bank_52a || ''}
                        onChange={(value) => handleChange('issuing_bank_52a', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('issuing_bank_52a', val)}
                        onBlur={(value) => handleBlur('issuing_bank_52a', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Amenment No (26E)"
                        value={data.number_of_amendment_26e || ''}
                        onChange={(value) => handleChange('number_of_amendment_26e', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('number_of_amendment_26e', val)}
                        onBlur={(value) => handleBlur('number_of_amendment_26e', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Date of Amendment (30)"
                        value={data.date_of_amendment_30 || ''}
                        onChange={(value) => handleChange('date_of_amendment_30', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('date_of_amendment_30', val)}
                        onBlur={(value) => handleBlur('date_of_amendment_30', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Purpose (22A)"
                        value={data.purpose_of_message_22a || ''}
                        onChange={(value) => handleChange('purpose_of_message_22a', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('purpose_of_message_22a', val)}
                        onBlur={(value) => handleBlur('purpose_of_message_22a', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Applicant Bank (51D)"
                        value={data.applicant_bank_51d || ''}
                        onChange={(value) => handleChange('applicant_bank_51d', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('applicant_bank_51d', val)}
                        onBlur={(value) => handleBlur('applicant_bank_51d', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Drafts at (42C)"
                        value={data.drafts_at_42c || ''}
                        onChange={(value) => handleChange('drafts_at_42c', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('drafts_at_42c', val)}
                        onBlur={(value) => handleBlur('drafts_at_42c', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Drawee (42A)"
                        value={data.drawee_42a || ''}
                        onChange={(value) => handleChange('drawee_42a', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('drawee_42a', val)}
                        onBlur={(value) => handleBlur('drawee_42a', value)}
                    />
                </div>
                {/* Missing fields as TextAreas */}
                <div className="space-y-2">
                    <EditableField
                        label="Charges (71D)"
                        value={data.charges_71d || ''}
                        onChange={(value) => handleChange('charges_71d', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('charges_71d', val)}
                        onBlur={(value) => handleBlur('charges_71d', value)}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="Period for Presentation (48)"
                        value={data.period_for_presentation_in_days_48 || ''}
                        onChange={(value) => handleChange('period_for_presentation_in_days_48', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('period_for_presentation_in_days_48', val)}
                        onBlur={(value) => handleBlur('period_for_presentation_in_days_48', value)}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <EditableField
                        label="Confirmation Instructions (49)"
                        value={data.confirmation_instructions_49 || ''}
                        onChange={(value) => handleChange('confirmation_instructions_49', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('confirmation_instructions_49', val)}
                        onBlur={(value) => handleBlur('confirmation_instructions_49', value)}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <EditableField
                        label="Instructions to Bank (78)"
                        value={data.instructions_to_the_paying_accepting_negotiating_bank_78 || ''}
                        onChange={(value) => handleChange('instructions_to_the_paying_accepting_negotiating_bank_78', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('instructions_to_the_paying_accepting_negotiating_bank_78', val)}
                        onBlur={(value) => handleBlur('instructions_to_the_paying_accepting_negotiating_bank_78', value)}
                        multiline={true}
                        rows={5}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <EditableField
                        label="Additional Conditions (47A)"
                        value={data.additional_conditions_47a || ''}
                        onChange={(value) => handleChange('additional_conditions_47a', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('additional_conditions_47a', val)}
                        onBlur={(value) => handleBlur('additional_conditions_47a', value)}
                        multiline={true}
                        rows={5}
                    />
                </div>
                <div className="space-y-2">
                    <EditableField
                        label="LC No"
                        value={data.lc_no}
                        onChange={(value) => handleChange('lc_no', value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                        readOnly={readOnly}
                        onFocusSearch={(val) => handleFocus('lc_no', val)}
                        onBlur={(value) => handleBlur('lc_no', value)}
                    />
                </div>
                <div className="space-y-4 col-span-2">
                    <div className="flex items-center justify-between">
                        <Label>Description of Goods (45A)</Label>
                        {!readOnly && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    const currentItems = data.description_of_good_45a_45b?.items || [];
                                    const newItem = {
                                        item_no: currentItems.length + 1,
                                        description: '',
                                    };
                                    onUpdate({
                                        ...data,
                                        description_of_good_45a_45b: {
                                            ...data.description_of_good_45a_45b,
                                            items: [...currentItems, newItem]
                                        }
                                    });
                                }}
                            >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Item
                            </Button>
                        )}
                    </div>
                    <div className="space-y-4">
                        {(Array.isArray(data.description_of_good_45a_45b)
                            ? data.description_of_good_45a_45b
                            : data.description_of_good_45a_45b?.items
                        )?.map((item, index) => (
                            <div key={index} className="space-y-2 p-4 border rounded-md relative group">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-base">Item {item.item_no}</span>
                                    {!readOnly && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive/90"
                                            onClick={() => {
                                                const currentItems = data.description_of_good_45a_45b?.items || [];
                                                const newItems = currentItems
                                                    .filter((_, i) => i !== index)
                                                    .map((item, i) => ({ ...item, item_no: i + 1 }));

                                                onUpdate({
                                                    ...data,
                                                    description_of_good_45a_45b: {
                                                        ...data.description_of_good_45a_45b,
                                                        items: newItems
                                                    }
                                                });
                                            }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                                <EditableField
                                    checked={false}
                                    value={item.description || ''}
                                    multiline
                                    rows={5}
                                    markAllCorrectTrigger={markAllCorrectTrigger}
                                    readOnly={readOnly}
                                    onFocusSearch={(val) => onFieldSearch?.(val)}
                                    onChange={(val) => {
                                        if (readOnly) return;
                                        const newItems = [...(data.description_of_good_45a_45b?.items || [])];
                                        newItems[index] = { ...newItems[index], description: val };

                                        onUpdate({
                                            ...data,
                                            description_of_good_45a_45b: {
                                                ...data.description_of_good_45a_45b,
                                                items: newItems
                                            }
                                        });
                                    }}
                                />
                                {!is45AMatched(item.description) && expected45A[index] && (
                                    <span className="text-xs text-red-500">
                                        From PI: {expected45A[index]}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-4 col-span-2">
                    <Label>Documents Required (46A)</Label>
                    <div className="space-y-4">
                        {STANDARD_46A_DOCS.map((std, index) => {
                            const item =
                                data.document_require_46a?.items?.find(i => i.item_no === std.item_no) ||
                                { ...std, conditions: '', annexures: [] };

                            return (
                                <div key={index} className="space-y-4 p-4 border rounded-md">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-base">
                                            {item.doc_type.replace(/_/g, ' ')}
                                        </span>
                                        {item.item_no && (
                                            <span className="text-xs px-2 py-1 bg-muted rounded">
                                                Item {item.item_no}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        {/* Conditions */}
                                        <EditableField
                                            label="Conditions"
                                            value={item.conditions || ''}
                                            onChange={(val) => {
                                                const currentItems = data.document_require_46a?.items || [];
                                                const existingIdx = currentItems.findIndex(i => i.item_no === std.item_no);

                                                let newItems;
                                                if (existingIdx > -1) {
                                                    newItems = currentItems.map((i, idx) =>
                                                        idx === existingIdx ? { ...i, conditions: val } : i
                                                    );
                                                } else {
                                                    newItems = [...currentItems, { ...item, conditions: val }];
                                                }

                                                onUpdate({
                                                    ...data,
                                                    document_require_46a: { ...data.document_require_46a, items: newItems }
                                                });
                                            }}
                                            markAllCorrectTrigger={markAllCorrectTrigger}
                                            readOnly={readOnly}
                                            multiline={true}
                                            rows={5}
                                            onFocusSearch={(val) => onFieldSearch?.(val)}
                                        />

                                        {/* Annexures */}
                                        {item.annexures && item.annexures.length > 0 && (
                                            <div className="space-y-3 mt-2">
                                                <span className="font-medium text-lg">Annexures</span>

                                                {item.annexures.map((annexure, aIdx) => (
                                                    <EditableField
                                                        key={aIdx}
                                                        label={`Annexure ${annexure.code ?? aIdx + 1}`}
                                                        value={annexure.text || ''}
                                                        onFocusSearch={(val) => onFieldSearch?.(val)}
                                                        onChange={(val) => {
                                                            const currentItems = data.document_require_46a?.items || [];
                                                            const existingIdx = currentItems.findIndex(i => i.item_no === std.item_no);

                                                            let newItems;
                                                            if (existingIdx > -1) {
                                                                newItems = currentItems.map((i, idx) =>
                                                                    idx === existingIdx
                                                                        ? {
                                                                            ...i,
                                                                            annexures: i.annexures?.map((a, ai) =>
                                                                                ai === aIdx ? { ...a, text: val } : a
                                                                            ),
                                                                        }
                                                                        : i
                                                                );
                                                            } else {
                                                                newItems = [...currentItems, {
                                                                    ...item,
                                                                    annexures: item.annexures?.map((a, ai) =>
                                                                        ai === aIdx ? { ...a, text: val } : a
                                                                    )
                                                                }];
                                                            }

                                                            onUpdate({
                                                                ...data,
                                                                document_require_46a: {
                                                                    ...data.document_require_46a,
                                                                    items: newItems
                                                                },
                                                            });
                                                        }}
                                                        markAllCorrectTrigger={markAllCorrectTrigger}
                                                        readOnly={readOnly}
                                                        multiline={true}
                                                        rows={4}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}