// No dependecies
function createElemWithText(h1 = "p", textContent = "", className){
    const element = document.createElement(h1);
    element.textContent = textContent;
       if(className){
    element.className = className;
    }    
return element;
}

function createSelectOptions(users){
    if (!users){
        return undefined;
    }
    return users.map(({ id, name }) => {
        const option = createElemWithText("option", name);
        option.value = id;
        return option;
    });
}

function toggleCommentSection(postId){
if(!postId){
    return undefined
}
    const sec = document.querySelector(`section[data-post-id="${postId}"]`)
if(sec){
sec.classList.toggle("hide");
}
return sec
}

function toggleCommentButton(postId){
if(!postId){
    return undefined
}
    const com = document.querySelector(`button[data-post-id="${postId}"]`)
        if(!com){
    return com;
        }

    if(com.textContent === "Show Comments"){
       com.textContent = "Hide Comments"
    }
    else{
        com.textContent = "Show Comments"
    }
    return com;
}

function deleteChildElements(parentElement){

    if (!(parentElement instanceof HTMLElement))
        return undefined

    let child = parentElement.lastElementChild
    while (child) {
        parentElement.removeChild(child)
        child = parentElement.lastElementChild
    }

    return parentElement
}

function addButtonListeners(){
const buttons = document.querySelectorAll("main button");

    if (buttons) {
        buttons.forEach((button) => {
            const postId = button.dataset.postId;

            if (postId) {
                button._toggleCommentsHandler = (event) => {
                    toggleComments(event, postId);
                };
                button.addEventListener("click", button._toggleCommentsHandler);
            }
        });
    }
    return buttons;
}

function removeButtonListeners(){
    const buttons = document.querySelectorAll("main button");

    buttons.forEach((button) => {
        const postId = button.dataset.postId;

        if (postId && button._toggleCommentsHandler) {
            button.removeEventListener("click", button._toggleCommentsHandler);
        }
    });

    return buttons;
}

function createComments(comments){
    if (!comments) {
        return undefined;
    }

    const fragment = document.createDocumentFragment();

    comments.forEach((comment) => {
        const article = document.createElement("article");
        const h3 = createElemWithText("h3", comment.name);
        const body = createElemWithText("p", comment.body);
        const email = createElemWithText("p", `From: ${comment.email}`);

        article.append(h3, body, email);
        fragment.append(article);
    });

    return fragment;
}

function populateSelectMenu(users){
    if (!users) {
        return undefined;
    }

    const selectMenu = document.querySelector("#selectMenu");
    const options = createSelectOptions(users);

    options.forEach((option) => {
        selectMenu.append(option);
    });

    return selectMenu;
}

// Async functions

async function getUsers (){
        try{
            const response = await fetch("https://jsonplaceholder.typicode.com/users");
            return await response.json();
        }catch (error){
            console.log(error)
        }
    };

async function getUserPosts(userId){
        if (!userId)
        return;
    try{
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}/posts`);
    return await response.json();
    } catch(error){
        console.error(error);
    }
}

async function getUser(userId){
    if (!userId)
        return
        try{
    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`);

    return await response.json();
    }
    catch (error){
    console.error(error);
    }
}

async function getPostComments(postId){
    if (!postId) return;
        try{
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`);
    return await response.json();
    }
catch (error) {
    console.error(error);
    }
};

async function displayComments(postId){
    if (!postId)
        return;

    const section = document.createElement("section");
    section.dataset.postId = postId;
    section.classList.add("comments", "hide");

    const comments = await getPostComments(postId);
    const fragment = createComments(comments);
    section.append(fragment);

    return section;
}

async function createPosts(posts){
    if (!posts) {
        return undefined;
    }

    const fragment = document.createDocumentFragment();

    for (const post of posts) {
        const article = document.createElement("article");
        const h2 = createElemWithText("h2", post.title);
        const body = createElemWithText("p", post.body);
        const postId = createElemWithText("p", `Post ID: ${post.id}`);

        const author = await getUser(post.userId);
        const authorInfo = createElemWithText("p", `Author: ${author.name} with ${author.company.name}`);
        const catchPhrase = createElemWithText("p", author.company.catchPhrase);

        const button = createElemWithText("button", "Show Comments");
        button.dataset.postId = post.id;

        const section = await displayComments(post.id);
        article.append(h2, body, postId, authorInfo, catchPhrase, button, section);
        fragment.append(article);
    }

    return fragment;
}

async function displayPosts(posts){
    const main = document.querySelector("main");
    const element = posts ? await createPosts(posts) : createElemWithText(
        "p",
        "Select an Employee to display their posts.",
        "default-text"
    );
    main.append(element);
    return element;
};

function toggleComments(event, postId) {
    if (!event || !postId) 
        return;
    event.target.listener = true;
    const section = toggleCommentSection(postId);
    const button = toggleCommentButton(postId);
        return [section, button];
}

async function refreshPosts(posts){
    if (!posts)
        return;
    const removeButtons = removeButtonListeners();
    const main = deleteChildElements(document.querySelector("main"));
    const display = await displayPosts(posts)
    const addButtons = addButtonListeners();
        return [removeButtons, main, display, addButtons]

}

async function selectMenuChangeEventHandler(event) {
    if (!event) return;

    const selectMenu = document.querySelector("#selectMenu");
        selectMenu.disabled = true;
    const userId = Number(event?.target?.value) || 1;
    console.log("Event value:", event?.target?.value, "Resolved userId:", userId);
    const posts = await getUserPosts(userId);
    const refreshPostsArray = await refreshPosts(posts);

    selectMenu.disabled = false;
    return [userId, posts, refreshPostsArray];
}

async function initPage(){
    const users = await getUsers();
    const select = populateSelectMenu(users);
    return [users, select];
}

async function initApp(){
    await initPage();
    const selectMenu = document.querySelector("#selectMenu");
    selectMenu.addEventListener("change", selectMenuChangeEventHandler);
}
initApp();