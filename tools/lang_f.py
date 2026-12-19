# Interface text, part F: receipts kept for claiming cashback only (2.20).
# Each entry is (English as the app shows it, French, Traditional Chinese for Hong Kong). Patterns use the placeholders described in lang_c.py.
F = [
    ("Claim only, not counted as spending", "Demande seulement, non comptée dans les dépenses", "只作申請，不計入支出"),
    ("For a receipt you're only claiming cashback on, such as shopping that isn't yours. It's left out of your spending, budgets, card rewards, reports and exports. The claim is tracked as usual.",
     "Pour un ticket dont vous demandez seulement le cashback, par exemple des achats qui ne sont pas les vôtres. Il n'entre pas dans vos dépenses, budgets, récompenses de carte, rapports ni exports. La demande est suivie comme d'habitude.",
     "適用於只申請現金回贈的收據，例如不是你自己的購物。它不會計入你的支出、預算、信用卡獎賞、報告或匯出資料。申請會照常追蹤。"),
    ("Claim only", "Demande seulement", "只作申請"),
    ("New claim", "Nouvelle demande", "新申請"),
    ("Edit claim", "Modifier la demande", "編輯申請"),
    ("Tick the cashback to claim, or untick Claim only.", "Cochez le cashback à demander, ou décochez Demande seulement.", "請剔選要申請的現金回贈，或取消剔選「只作申請」。"),
    ("1 claim-only receipt isn't counted.", "1 ticket en demande seulement n'est pas compté.", "有 1 張只作申請的收據未計算在內。"),
]
RULES_F = [
    ("{n} claim-only receipts aren't counted.", "{n} tickets en demande seulement ne sont pas comptés.", "有 {n} 張只作申請的收據未計算在內。"),
    ("{day} {n} {month}: nothing spent, a claim to send", "{day} {n} {month} : aucune dépense, une demande à envoyer", "{month}{n}日{day}：沒有支出，有申請待寄出"),
]
