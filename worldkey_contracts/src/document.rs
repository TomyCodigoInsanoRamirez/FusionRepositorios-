use crate::{identity, ContractError};
use soroban_sdk::{
    contract, contractimpl, contracttype, panic_with_error, symbol_short, Address, Env, String, Vec,
};

#[contract]
pub struct DocumentContract;

#[contracttype]
#[derive(Clone)]
pub struct DocumentRecord {
    pub doc_id: u64,
    pub owner_pubkey: Address,
    pub hash: String,
    pub metadata_uri: String,
    pub permissions: Vec<Address>,
}

#[contracttype]
pub enum DataKey {
    Admin,
    IdentityContract,
    NextDocId,
    Document(u64),
    HashIndex(String),
    OwnerDocs(Address),
    TargetDocs(Address),
}

#[contractimpl]
impl DocumentContract {
    pub fn init(env: Env, identity_contract: Address) {
        let invoker = env.invoker();
        invoker.require_auth();

        if env.storage().instance().has(&DataKey::IdentityContract) {
            panic_with_error!(env, ContractError::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::IdentityContract, &identity_contract);
        env.storage().instance().set(&DataKey::Admin, &invoker);
        env.storage().instance().set(&DataKey::NextDocId, &0u64);
    }

    pub fn create_document(env: Env, hash: String, metadata_uri: String) -> DocumentRecord {
        let owner = env.invoker();
        owner.require_auth();

        if env
            .storage()
            .persistent()
            .has(&DataKey::HashIndex(hash.clone()))
        {
            panic_with_error!(env, ContractError::DocumentExists);
        }

        Self::assert_identity_exists(&env, &owner);

        let doc_id = Self::next_doc_id(&env);
        let permissions = Vec::new(&env);
        let record = DocumentRecord {
            doc_id,
            owner_pubkey: owner.clone(),
            hash: hash.clone(),
            metadata_uri,
            permissions,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Document(doc_id), &record);
        env.storage()
            .persistent()
            .set(&DataKey::HashIndex(hash), &doc_id);

        Self::append_owner_doc(&env, &owner, doc_id);
        Self::emit_created(&env, &record);

        record
    }

    pub fn share_document(env: Env, owner: Address, doc_id: u64, target: Address) -> DocumentRecord {
        owner.require_auth();
        Self::assert_identity_exists(&env, &owner);
        Self::assert_identity_exists(&env, &target);

        let mut record = Self::load_document(&env, doc_id);
        if record.owner_pubkey != owner {
            panic_with_error!(env, ContractError::NotAuthorized);
        }

        if !Self::contains_address(&record.permissions, &target) {
            record.permissions.push_back(target.clone());
        }

        env.storage()
            .persistent()
            .set(&DataKey::Document(doc_id), &record);
        Self::append_target_doc(&env, &target, doc_id);
        Self::emit_shared(&env, &record, &target);
        record
    }

    pub fn revoke_access(env: Env, owner: Address, doc_id: u64, target: Address) -> DocumentRecord {
        owner.require_auth();

        let mut record = Self::load_document(&env, doc_id);
        if record.owner_pubkey != owner {
            panic_with_error!(env, ContractError::NotAuthorized);
        }

        if Self::remove_address(&env, &mut record.permissions, &target) {
            env.storage()
                .persistent()
                .set(&DataKey::Document(doc_id), &record);
            Self::remove_target_doc(&env, &target, doc_id);
            Self::emit_revoked(&env, &record, &target);
        }

        record
    }

    pub fn get_document(env: Env, doc_id: u64) -> Option<DocumentRecord> {
        env.storage().persistent().get(&DataKey::Document(doc_id))
    }

    pub fn get_document_by_hash(env: Env, hash: String) -> Option<DocumentRecord> {
        env.storage()
            .persistent()
            .get::<_, u64>(&DataKey::HashIndex(hash))
            .and_then(|id| env.storage().persistent().get(&DataKey::Document(id)))
    }

    pub fn list_documents(env: Env, owner: Address) -> Vec<DocumentRecord> {
        let ids = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::OwnerDocs(owner))
            .unwrap_or_else(|| Vec::new(&env));

        let mut docs = Vec::new(&env);
        for doc_id in ids.iter() {
            if let Some(record) =
                env.storage().persistent().get::<_, DocumentRecord>(&DataKey::Document(doc_id))
            {
                docs.push_back(record);
            }
        }
        docs
    }

    pub fn list_shared_with(env: Env, target: Address) -> Vec<DocumentRecord> {
        let ids = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::TargetDocs(target))
            .unwrap_or_else(|| Vec::new(&env));

        let mut docs = Vec::new(&env);
        for doc_id in ids.iter() {
            if let Some(record) =
                env.storage().persistent().get::<_, DocumentRecord>(&DataKey::Document(doc_id))
            {
                docs.push_back(record);
            }
        }
        docs
    }

    fn identity_contract(env: &Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::IdentityContract)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::NotInitialized))
    }

    fn assert_identity_exists(env: &Env, address: &Address) {
        let contract = Self::identity_contract(env);
        let client = identity::IdentityContractClient::new(env, &contract);
        if client.get_identity(address).is_none() {
            panic_with_error!(env.clone(), ContractError::IdentityNotFound);
        }
    }

    fn next_doc_id(env: &Env) -> u64 {
        let current = env
            .storage()
            .instance()
            .get::<_, u64>(&DataKey::NextDocId)
            .unwrap_or(0);
        let next = current
            .checked_add(1)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::Overflow));
        env.storage().instance().set(&DataKey::NextDocId, &next);
        next
    }

    fn append_owner_doc(env: &Env, owner: &Address, doc_id: u64) {
        let mut docs = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::OwnerDocs(owner.clone()))
            .unwrap_or_else(|| Vec::new(env));
        docs.push_back(doc_id);
        env.storage()
            .persistent()
            .set(&DataKey::OwnerDocs(owner.clone()), &docs);
    }

    fn append_target_doc(env: &Env, target: &Address, doc_id: u64) {
        let mut docs = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::TargetDocs(target.clone()))
            .unwrap_or_else(|| Vec::new(env));

        for existing in docs.iter() {
            if existing == doc_id {
                env.storage()
                    .persistent()
                    .set(&DataKey::TargetDocs(target.clone()), &docs);
                return;
            }
        }

        docs.push_back(doc_id);
        env.storage()
            .persistent()
            .set(&DataKey::TargetDocs(target.clone()), &docs);
    }

    fn remove_target_doc(env: &Env, target: &Address, doc_id: u64) {
        let mut docs = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::TargetDocs(target.clone()))
            .unwrap_or_else(|| Vec::new(env));

        let mut next = Vec::new(env);
        for value in docs.iter() {
            if value != doc_id {
                next.push_back(value);
            }
        }

        env.storage()
            .persistent()
            .set(&DataKey::TargetDocs(target.clone()), &next);
    }

    fn load_document(env: &Env, doc_id: u64) -> DocumentRecord {
        env.storage()
            .persistent()
            .get::<_, DocumentRecord>(&DataKey::Document(doc_id))
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::DocumentNotFound))
    }

    fn contains_address(list: &Vec<Address>, address: &Address) -> bool {
        for entry in list.iter() {
            if &entry == address {
                return true;
            }
        }
        false
    }

    fn remove_address(env: &Env, list: &mut Vec<Address>, address: &Address) -> bool {
        let mut updated = Vec::new(env);
        let mut removed = false;
        for entry in list.iter() {
            if &entry == address {
                removed = true;
            } else {
                updated.push_back(entry);
            }
        }
        if removed {
            *list = updated;
        }
        removed
    }

    fn emit_created(env: &Env, record: &DocumentRecord) {
        env.events().publish(
            (
                symbol_short!("document"),
                symbol_short!("created"),
                record.doc_id,
            ),
            record.clone(),
        );
    }

    fn emit_shared(env: &Env, record: &DocumentRecord, target: &Address) {
        env.events().publish(
            (
                symbol_short!("document"),
                symbol_short!("shared"),
                record.doc_id,
            ),
            target.clone(),
        );
    }

    fn emit_revoked(env: &Env, record: &DocumentRecord, target: &Address) {
        env.events().publish(
            (
                symbol_short!("document"),
                symbol_short!("revoked"),
                record.doc_id,
            ),
            target.clone(),
        );
    }
}
