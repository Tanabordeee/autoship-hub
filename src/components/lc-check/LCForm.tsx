import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LCDocument } from '@/types';

// Mock Data for Comparison - Moved from LCCheck
const MOCK_PI_COMPARISON = {
    shipper: 'GLOBAL EXPORT SYSTEMS INC.',
    consignee: 'MOCK IMPORT CO., LTD.',
    port_of_loading: 'SHANGHAI',
    port_of_discharge: 'BANGKOK',
    date: '2024-01-14',
    items: [
        `01 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`,
        `02 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`
    ]
};

interface LCFormProps {
    data: LCDocument;
    onUpdate: (data: LCDocument) => void;
    readOnly?: boolean;
}

export function LCForm({ data, onUpdate, readOnly = false }: LCFormProps) {

    const checkMatch = (value: string | undefined, expected: string) => {
        if (!value) return false;
        return value.trim() === expected.trim();
    };

    const handleChange = (field: keyof LCDocument, value: any) => {
        if (readOnly) return;
        onUpdate({ ...data, [field]: value });
    };

    return (
        <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
            <h3 className="font-semibold text-lg">Extracted Information</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="lc_no">LC No</Label>
                    <Input
                        id="lc_no"
                        value={data.lc_no}
                        onChange={(e) => handleChange('lc_no', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="documentary_credit_number_20">Credit Number (20)</Label>
                    <Input
                        id="documentary_credit_number_20"
                        value={data.documentary_credit_number_20}
                        onChange={(e) => handleChange('documentary_credit_number_20', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="date_of_issue_32C" className="flex items-center gap-2">
                        <span>Date of Issue (32C)</span>
                    </label>
                    <Input
                        id="date_of_issue_32C"
                        type="date"
                        value={data.date_of_issue_32C}
                        onChange={(e) => handleChange('date_of_issue_32C', e.target.value)}
                        className={!checkMatch(data.date_of_issue_32C, MOCK_PI_COMPARISON.date) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.date_of_issue_32C, MOCK_PI_COMPARISON.date) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.date}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date_and_place_of_expiry_31D">Date/Place Expiry (31D)</Label>
                    <Input
                        id="date_and_place_of_expiry_31D"
                        value={data.date_and_place_of_expiry_31D}
                        onChange={(e) => handleChange('date_and_place_of_expiry_31D', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="applicant_61" className="flex items-center gap-2">
                        <span>Applicant (61)</span>
                    </label>
                    <Input
                        id="applicant_61"
                        value={data.applicant_61}
                        onChange={(e) => handleChange('applicant_61', e.target.value)}
                        className={!checkMatch(data.applicant_61, MOCK_PI_COMPARISON.consignee) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.applicant_61, MOCK_PI_COMPARISON.consignee) && (
                        <span className="text-xs text-red-500">From PI Consignee: {MOCK_PI_COMPARISON.consignee}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="beneficiary_59" className="flex items-center gap-2">
                        <span>Beneficiary (59)</span>
                    </label>
                    <Input
                        id="beneficiary_59"
                        value={data.beneficiary_59}
                        onChange={(e) => handleChange('beneficiary_59', e.target.value)}
                        className={!checkMatch(data.beneficiary_59, MOCK_PI_COMPARISON.shipper) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.beneficiary_59, MOCK_PI_COMPARISON.shipper) && (
                        <span className="text-xs text-red-500">From PI Shipper: {MOCK_PI_COMPARISON.shipper}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="currency_code_32B">Currency (32B)</Label>
                    <Input
                        id="currency_code_32B"
                        value={data.currency_code_32B}
                        onChange={(e) => handleChange('currency_code_32B', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="latest_date_of_shipment_44C">Latest Date of Shipment (44C)</Label>
                    <Input
                        id="latest_date_of_shipment_44C"
                        value={data.latest_date_of_shipment_44C}
                        onChange={(e) => handleChange('latest_date_of_shipment_44C', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="port_of_loading_of_departure_44E" className="flex items-center gap-2">
                        <span>Port of Loading (44E)</span>
                    </label>
                    <Input
                        id="port_of_loading_of_departure_44E"
                        value={data.port_of_loading_of_departure_44E}
                        onChange={(e) => handleChange('port_of_loading_of_departure_44E', e.target.value)}
                        className={!checkMatch(data.port_of_loading_of_departure_44E, MOCK_PI_COMPARISON.port_of_loading) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.port_of_loading_of_departure_44E, MOCK_PI_COMPARISON.port_of_loading) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.port_of_loading}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="port_of_discharge_44F" className="flex items-center gap-2">
                        <span>Port of Discharge (44F)</span>
                    </label>
                    <Input
                        id="port_of_discharge_44F"
                        value={data.port_of_discharge_44F}
                        onChange={(e) => handleChange('port_of_discharge_44F', e.target.value)}
                        className={!checkMatch(data.port_of_discharge_44F, MOCK_PI_COMPARISON.port_of_discharge) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.port_of_discharge_44F, MOCK_PI_COMPARISON.port_of_discharge) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.port_of_discharge}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="Date_of_issue_31C" className="flex items-center gap-2">
                        <span>Date of Issue (31C)</span>
                    </label>
                    <Input
                        id="Date_of_issue_31C"
                        type="date"
                        value={data.Date_of_issue_31C || ''}
                        onChange={(e) => handleChange('Date_of_issue_31C', e.target.value)}
                        className={!checkMatch(data.Date_of_issue_31C, MOCK_PI_COMPARISON.date) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.Date_of_issue_31C, MOCK_PI_COMPARISON.date) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.date}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sender_reference_20">Sender Reference (20)</Label>
                    <Input
                        id="sender_reference_20"
                        value={data.sender_reference_20 || ''}
                        onChange={(e) => handleChange('sender_reference_20', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="receiver_reference_21">Receiver Reference (21)</Label>
                    <Input
                        id="receiver_reference_21"
                        value={data.receiver_reference_21 || ''}
                        onChange={(e) => handleChange('receiver_reference_21', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="issuing_bank_reference_23">Issuing Bank Ref (23)</Label>
                    <Input
                        id="issuing_bank_reference_23"
                        value={data.issuing_bank_reference_23 || ''}
                        onChange={(e) => handleChange('issuing_bank_reference_23', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="issuing_bank_52A">Issuing Bank (52A)</Label>
                    <Input
                        id="issuing_bank_52A"
                        value={data.issuing_bank_52A || ''}
                        onChange={(e) => handleChange('issuing_bank_52A', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="number_of_amendment_26E">Amenment No (26E)</Label>
                    <Input
                        id="number_of_amendment_26E"
                        value={data.number_of_amendment_26E || ''}
                        onChange={(e) => handleChange('number_of_amendment_26E', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date_of_amendment_30">Date of Amendment (30)</Label>
                    <Input
                        id="date_of_amendment_30"
                        type="date"
                        value={data.date_of_amendment_30 || ''}
                        onChange={(e) => handleChange('date_of_amendment_30', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="purpose_of_message_22A">Purpose (22A)</Label>
                    <Input
                        id="purpose_of_message_22A"
                        value={data.purpose_of_message_22A || ''}
                        onChange={(e) => handleChange('purpose_of_message_22A', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="applicant_bank_51D">Applicant Bank (51D)</Label>
                    <Input
                        id="applicant_bank_51D"
                        value={data.applicant_bank_51D || ''}
                        onChange={(e) => handleChange('applicant_bank_51D', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="drafts_at_42C">Drafts at (42C)</Label>
                    <Input
                        id="drafts_at_42C"
                        value={data.drafts_at_42C || ''}
                        onChange={(e) => handleChange('drafts_at_42C', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="drawee_42A">Drawee (42A)</Label>
                    <Input
                        id="drawee_42A"
                        value={data.drawee_42A || ''}
                        onChange={(e) => handleChange('drawee_42A', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                {/* Missing fields as TextAreas */}
                <div className="space-y-2">
                    <Label htmlFor="sequence_of_total_27">Sequence of Total (27)</Label>
                    <Textarea
                        id="sequence_of_total_27"
                        value={data.sequence_of_total_27}
                        onChange={(e) => handleChange('sequence_of_total_27', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="form_of_documentary_credit_40A">Form of Documentary Credit (40A)</Label>
                    <Textarea
                        id="form_of_documentary_credit_40A"
                        value={data.form_of_documentary_credit_40A}
                        onChange={(e) => handleChange('form_of_documentary_credit_40A', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="applicable_rules_40E">Applicable Rules (40E)</Label>
                    <Textarea
                        id="applicable_rules_40E"
                        value={data.applicable_rules_40E}
                        onChange={(e) => handleChange('applicable_rules_40E', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="avaliable_with_41D">Available With (41D)</Label>
                    <Textarea
                        id="avaliable_with_41D"
                        value={data.avaliable_with_41D}
                        onChange={(e) => handleChange('avaliable_with_41D', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="partial_shipments_43P">Partial Shipments (43P)</Label>
                    <Textarea
                        id="partial_shipments_43P"
                        value={data.partial_shipments_43P}
                        onChange={(e) => handleChange('partial_shipments_43P', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="transhipment_43T">Transhipment (43T)</Label>
                    <Textarea
                        id="transhipment_43T"
                        value={data.transhipment_43T}
                        onChange={(e) => handleChange('transhipment_43T', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="charges_71D">Charges (71D)</Label>
                    <Textarea
                        id="charges_71D"
                        value={data.charges_71D}
                        onChange={(e) => handleChange('charges_71D', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="period_for_presentation_in_days_48">Period for Presentation (48)</Label>
                    <Textarea
                        id="period_for_presentation_in_days_48"
                        value={data.period_for_presentation_in_days_48}
                        onChange={(e) => handleChange('period_for_presentation_in_days_48', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="confirmation_instructions_49">Confirmation Instructions (49)</Label>
                    <Textarea
                        id="confirmation_instructions_49"
                        value={data.confirmation_instructions_49}
                        onChange={(e) => handleChange('confirmation_instructions_49', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="instructions_to_the_paying_accepting_negotiating_bank_78">Instructions to Bank (78)</Label>
                    <Textarea
                        id="instructions_to_the_paying_accepting_negotiating_bank_78"
                        value={data.instructions_to_the_paying_accepting_negotiating_bank_78}
                        onChange={(e) => handleChange('instructions_to_the_paying_accepting_negotiating_bank_78', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="additional_conditions_47A">Additional Conditions (47A)</Label>
                    </div>
                    <Textarea
                        id="additional_conditions_47A"
                        value={data.additional_conditions_47A}
                        onChange={(e) => handleChange('additional_conditions_47A', e.target.value)}
                        className="resize-none h-32"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-4 col-span-2">
                    <Label>Description of Goods (45A)</Label>
                    <div className="space-y-4">
                        {data.a_description_of_good_45A.items?.map((item, index) => (
                            <div key={index} className="space-y-2 p-4 border rounded-md">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-base">Item {item.item_no}</span>
                                </div>
                                <Textarea
                                    value={item.description}
                                    onChange={(e) => {
                                        if (readOnly) return;
                                        const newItems = [...data.a_description_of_good_45A.items!];
                                        newItems[index] = { ...newItems[index], description: e.target.value };
                                        onUpdate({
                                            ...data,
                                            a_description_of_good_45A: { items: newItems }
                                        });
                                    }}
                                    className={`resize-none h-32 font-mono text-sm ${!checkMatch(item.description, MOCK_PI_COMPARISON.items[index])
                                        ? "border-red-500 bg-red-50"
                                        : "border-green-500 bg-green-50"
                                        }`}
                                    disabled={readOnly}
                                />
                                {!checkMatch(item.description, MOCK_PI_COMPARISON.items[index]) && (
                                    <div className="text-xs text-red-500 mt-1 p-2 bg-white rounded border border-red-200">
                                        <p className="font-bold underline mb-1">Mismatch with PI:</p>
                                        <pre className="whitespace-pre-wrap font-mono relative">
                                            {MOCK_PI_COMPARISON.items[index] || "No corresponding item in PI"}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-4 col-span-2">
                    <Label>Documents Required (46A)</Label>
                    <div className="space-y-4">
                        {data.document_require_46A.items?.map((item, index) => (
                            <div key={index} className="space-y-4 p-4">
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
                                    <Textarea
                                        id="conditions"
                                        value={item.conditions}
                                        onChange={(e) => {
                                            if (readOnly) return;
                                            onUpdate({ ...data, document_require_46A: { ...data.document_require_46A, items: data.document_require_46A.items.map((i, idx) => idx === index ? { ...i, conditions: e.target.value } : i) } })
                                        }}
                                        className="resize-none h-32"
                                        disabled={readOnly}
                                    />

                                    {item.issuer && (
                                        <div>
                                            <span className="font-medium text-sm">Issuer</span>
                                            <Textarea
                                                id="issuer"
                                                value={item.issuer}
                                                onChange={(e) => {
                                                    if (readOnly) return;
                                                    onUpdate({ ...data, document_require_46A: { ...data.document_require_46A, items: data.document_require_46A.items.map((i, idx) => idx === index ? { ...i, issuer: e.target.value } : i) } })
                                                }}
                                                className="resize-none h-32 mt-2"
                                                disabled={readOnly}
                                            />
                                        </div>
                                    )}
                                    {item.annexures && item.annexures.length > 0 && (
                                        <div>
                                            <span className="font-medium text-sm">Annexures:</span>
                                            <Textarea
                                                id="annexures"
                                                value={item.annexures ? item.annexures.join('\n') : ''}
                                                onChange={(e) => {
                                                    if (readOnly) return;
                                                    onUpdate({ ...data, document_require_46A: { ...data.document_require_46A, items: data.document_require_46A.items.map((i, idx) => idx === index ? { ...i, annexures: e.target.value.split('\n') } : i) } })
                                                }}
                                                className="resize-none h-32 mt-2"
                                                disabled={readOnly}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
