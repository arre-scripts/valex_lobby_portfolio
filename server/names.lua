AddEventHandler("valex_core:NameChanged", function(_, name, account)
    for _, marks in pairs(Marks.byKey) do
        if (marks.remind[account.id]) then marks.remind[account.id] = name end
        if (marks.signup[account.id]) then marks.signup[account.id] = name end
    end

    MySQL.update("UPDATE lobby_event_marks SET name = ? WHERE player_id = ?", {name, account.id})
end)