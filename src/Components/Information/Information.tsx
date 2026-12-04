import "./Information.css";
import Topbar from "../Topbar/TopBar";
import { useEffect, useState } from 'react'
import axios from "axios";
import Article from "../First_page/article";
import { jwtDecode } from "jwt-decode";

export default function Information(props) {
  const tabs = [

    { id: "1", label: "My Posts", href: "#your-feed" },
    { id: "2", label: "Favoried Posts", href: "#your-feed" },
  ];


  const [activeTab, setActiveTab] = useState("1");
  const [AticleList1, setAticleList1] = useState([]);
  const [Bio, setBio] = useState("");
  const [Name, setName] = useState("")



  const PostArticle = (tab) => {
    setActiveTab(tab.id);
    if (tab.id == 1) {
      axios.get(`http://192.168.0.112:3000/articles?author=${localStorage.getItem("NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }).then((res) => {
          // console.log("res.data.MyPostsList===>>>",res.data.articles);


          setAticleList1(res.data.articles);
          // FavoritedPostsList = res.data.FavoritedPostsList;

        }).catch((err) => {
          //console.log("err===>>", err);

        })
    } else {
      axios.get(`http://192.168.0.112:3000/articles?favorited=${localStorage.getItem("NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }).then((res) => {

          setAticleList1(res.data.articles);

        }).catch((err) => {
          //console.log("err===>>", err);

        })
    }
  }

  useEffect(() => {
    console.log("props.name===>>>", localStorage.getItem("TEMP_NAME"));
    if (localStorage.getItem("TEMP_NAME") == "") {
      setName(localStorage.getItem("NAME"));

      axios.get(`http://192.168.0.112:3000/articles?author=${localStorage.getItem("NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }).then((res) => {
          // console.log("res.data.MyPostsList===>>>",res.data.articles);


          setAticleList1(res.data.articles);
          // FavoritedPostsList = res.data.FavoritedPostsList;

        }).catch((err) => {
          //console.log("err===>>", err);

        })


      axios.get(`http://192.168.0.112:3000/profiles/${localStorage.getItem("NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }
      ).then((res) => {
        console.log("res123123123123===>>>>>>", res);
        setBio(res.data.profile.bio)


      }).catch((err) => {

      })
    } else {
      setName(localStorage.getItem("TEMP_NAME"));

      axios.get(`http://192.168.0.112:3000/articles?author=${localStorage.getItem("TEMP_NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }).then((res) => {
          // console.log("res.data.MyPostsList===>>>",res.data.articles);


          setAticleList1(res.data.articles);
          // FavoritedPostsList = res.data.FavoritedPostsList;

        }).catch((err) => {
          //console.log("err===>>", err);

        })


      axios.get(`http://192.168.0.112:3000/profiles/${localStorage.getItem("TEMP_NAME")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },
        }
      ).then((res) => {
        console.log("res123123123123===>>>>>>", res);
        setBio(res.data.profile.bio)


      }).catch((err) => {

      })
    }





    // axios.get(`http://192.168.0.112:3000/articles?author=${localStorage.getItem("NAME")}`,  
    //         {
    //           headers: {
    //             Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //         },
    //       } ).then((res) =>{ 
    //   About = res.data.About;
    //   MyPostsList = res.data.MyPostsList;
    //   FavoritedPostsList = res.data.FavoritedPostsList;

    // }).catch((err) =>{
    //   //console.log("err===>>", err);

    // })
  }, [])
  return (
    <div className="profile-page">
      <Topbar />

      <section className="hero">
        <div className="hero-content">
          <div className="author-avatar" aria-label="sarahchen">
            {/* <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9 10h.01" />
              <path d="M15 10h.01" />
              <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
            </svg> */}
            <img src={`https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAx2Q9z7bphFqHGGJGsv8llZm6-hoxwSZh8ueLA4N0GQ&s=10`} style={{width:"100px"}}/>
          </div>

          <h2 style={{ color: "#999" }}>
            {/* {localStorage.getItem("TOKEN_INFORMATION") != null && localStorage.getItem("NAME")} */}
            {Name}

          </h2>

          <span style={{ color: "#999" }} >{Bio}</span>
          {localStorage.getItem("TEMP_NAME") == ""&&<a href="Settings"><button className="edit-btn">
            ⚙ Edit Profile Settings
          </button>
          </a>}

          {/* {localStorage.getItem("TEMP_NAME") == ""&&<a href="Settings"><button className="edit-btn">
            ⚙ Edit Profile Settings
          </button>
          </a>} */}
        </div>
      </section>

      <main className="container">
        <div className="tabs">
          <div className="feed-tabs">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  onClick={(e) => {
                    e.preventDefault();
                    PostArticle(tab);
                  }}
                  className={`feed-tab-link ${isActive ? "is-active" : ""}`}
                >
                  {tab.label}
                </a>
              );
            })}
          </div>
        </div>

        <div className="empty-state" style={{ paddingTop: "0vh" }}>
          {AticleList1.map((item) => {
            return <Article favoritesCount={item.favoritesCount} id={item.slug} name={item.author.username} createdAt={item.author.createdAt} body={item.body} title={item.title} />
          })}



        </div>


      </main>

    </div>
  );
}