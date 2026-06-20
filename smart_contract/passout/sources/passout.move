module passout::passout {
    use std::string;
    use sui::event;
    use sui::dynamic_field;

    public struct StringAdded has copy, drop {
        value: string::String
    }

    public struct StringUpdated has copy, drop {
        value: string::String
    }

    public struct StringDeleted has copy, drop {
        value: string::String
    }

    public struct StringNotFound has copy, drop {
        value: string::String
    }

    public struct StringStore has key {
        id: sui::object::UID
    }

    fun init(ctx: &mut sui::tx_context::TxContext) {
        sui::transfer::share_object(StringStore {
            id: sui::object::new(ctx)
        });
    }

    public entry fun add_string(
        store: &mut StringStore,
        value: string::String,
        _ctx: &mut sui::tx_context::TxContext
    ) {
        let key = create_string_key(&value);
        
        if (dynamic_field::exists_with_type<string::String, string::String>(&store.id, key)) {
            let _ = dynamic_field::remove<string::String, string::String>(&mut store.id, key);
            dynamic_field::add<string::String, string::String>(&mut store.id, key, value);
            event::emit(StringUpdated { value });
        } else {
            dynamic_field::add<string::String, string::String>(&mut store.id, key, value);
            event::emit(StringAdded { value });
        }
    }

    public entry fun delete_string(
        store: &mut StringStore,
        value: string::String
    ) {
        let key = create_string_key(&value);
        
        if (dynamic_field::exists_with_type<string::String, string::String>(&store.id, key)) {
            let _ = dynamic_field::remove<string::String, string::String>(&mut store.id, key);
            event::emit(StringDeleted { value });
        } else {
            event::emit(StringNotFound { value });
        }
    }

    fun create_string_key(value: &string::String): string::String {
        let mut key = string::utf8(b"string_");
        string::append(&mut key, *value);
        key
    }

    public fun string_exists(
        store: &StringStore,
        value: string::String
    ): bool {
        dynamic_field::exists_with_type<string::String, string::String>(
            &store.id, 
            create_string_key(&value)
        )
    }
}